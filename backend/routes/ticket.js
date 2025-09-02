const express = require('express');
const router = express.Router();
const mime = require('mime-types');

const Ticket = require('../models/Ticket');
const authenticate = require('../middleware/auth'); // JWT middleware
const isAdmin = require('../middleware/isAdmin');
const isAgentOrAdmin = require('../middleware/isAgentOrAdmin');

const { buildUploader } = require('../middleware/upload');
const uploader = buildUploader();


router.post('/', authenticate, async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;

        const newTicket = new Ticket({
            title,
            description,
            category,
            priority,
            userId: req.user.id // Attach the user ID from the JWT
        });

        await newTicket.save();
        res.status(201).json({ message: 'Ticket created successfully', ticket: newTicket });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to create ticket', error: error.message });
    }

});

// GET /api/tickets - ดู Ticket ทั้งหมดของผู้ใช้ที่ล็อกอินอยู่
router.get('/', authenticate, async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user.id });
    res.status(200).json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tickets' });
  }
});

// GET /api/tickets/all - ดู Ticket ทั้งหมด (สำหรับผู้ดูแลระบบ)
router.get('/all', authenticate, isAdmin, async (req, res) => {
  try {
      const { category,
              status,
              priority,
              urgency,
              department, 
              q, 
              page = 1, 
              limit = 20, 
              sort
             } = req.query;
      const query = {};
      if (category) query.category = category;
      if (status) query.status = status;
      if (priority) query.priority = priority;
      if (urgency) query.urgency = urgency;
      if (department) query.department = department;

      if (q) {
        const regex = new RegExp(String(q),'i');
        query.$or = [
          {title: regex},
          {description: regex},
        ]
      };

      const p = Math.max(parseInt(page, 10) || 1,1);
      const l = Math.max(parseInt(limit,10) || 20,1); // <-- ใช้ l แทน 1
      let sortObj = {updatedAt: -1};

      if (sort) {
        try {
          if (typeof sort === 'string' && sort.trim().startsWith('{')) {
            sortObj = JSON.parse(sort);
          } else {
            const [k,v] = String(sort).split(',').map(s => s.trim());
            if (k) sortObj = {[k]: Number(v) || -1}
          }
        } catch (_) {}
      }

      const [data,total] = await Promise.all([
        Ticket.find(query).sort(sortObj).skip((p - 1) * l).limit(l)
          .populate('userId','username email')
          .populate('assignee','username email')
          .populate('comments.userId', 'username'),
        Ticket.countDocuments(query),
      ]);

      return res.status(200).json({ data, total, page: p, limit: l });

  } catch (err) {
    res.status(500).json({ message: 'Admin failed to fetch tickets' });
  }
});

//GET
router.get('/agent_assign', authenticate, isAgentOrAdmin, async (req, res) => {
  try {
    const {
      status,
      page = 1,
      limit = 20,
      sort,
      q,
    } = req.query;
    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const query = { assignee : req.user.id };
    if (status) query.status = status;

    if (q) {
      const regex = new RegExp(String(q),'i');
      query.$or = [
        {title : regex},
        {description : regex},
      ];}
      let sortObj = { updatedAt: -1 };
      if (sort) {
        try {
          if (typeof sort === 'string' && sort.trim().startsWith('{')) {
            sortObj = JSON.parse(sort);
          } else {
            const [k,v] = String(sort).split(',').map(s => s.trim());
            if (k) sortObj = {[k]: Number(v) || -1}
          }

        } catch (_) {}

      }
      const [data,total] = await Promise.all([
      Ticket.find(query).sort(sortObj).skip((p - 1) * l).limit(l)
        .populate('userId','username email')
        .populate('assignee','username email')
        .populate('comments.userId', 'username'),
        Ticket.countDocuments(query),
      ]);
      return res.status(200).json({ data, total, page: p, limit: l });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to retrieve tickets' });
  }
});

//
router.post('/:id/comments/attachments', authenticate, uploader.array('attachments', 10), async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).select('_id userId assignee');
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    const isOwner    = ticket.userId && String(ticket.userId) === String(req.user.id);
    const isAssignee = ticket.assignee && String(ticket.assignee) === String(req.user.id);
    const isAdmin    = req.user.role === 'admin';
    if (!isOwner && !isAssignee && !isAdmin) {
      return res.status(403).json({ message: 'Unauthorized to add attachments' });
    }

    const host = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const files = (req.files || []).map(f => {
      const mt = f.mimetype || mime.lookup(f.originalname) || 'application/octet-stream';
      return {
        name : f.originalname,
        url : `${host}/uploads/${ticket._id}/${f.filename}`,
        mimeType : String(mt),
        size : f.size || 0,
      };
    });
    return res.status(201).json({ files });
  } 
  catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to upload attachments' });
  }
});

//PATCH Update Ticket Status
router.patch('/:id/status', authenticate, isAgentOrAdmin , async(req,res) => {
  try {
    const {status: to,closingReason} = req.body;
    const allowed = ['open','in_progress','closed'];
    if (!allowed.includes(to)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    const isAdmin = req.user.role === 'admin';
    const isAssignee = ticket.assignee && String(ticket.assignee) === String(req.user.id);

    if (!isAdmin && !isAssignee) {
      return res.status(403).json({ message: 'Unauthorized to update status' });
    }

    const from = ticket.status;
    const nextOf = {open: ['in_progress'], in_progress: ['closed'], closed: []};
    const isForward = nextOf[from]?.includes(to);
    const isBackward = nextOf[to]?.includes(from);

    if (!isAdmin && (isBackward || !isForward)) {
      return res.status(400).json({ message: `Invalid transition ${from} -> ${to} (agent)` });
    }

    if (to === 'closed' && !String(closingReason || '').trim()) {
      return res.status(400).json({ message: 'closingReason is required when closing' });
    }

    ticket.status = to;
    ticket.updatedAt = new Date();
    ticket.closingReason = (to === 'closed') ? String(closingReason).trim() : null;
    ticket.statusHistory.push({
      from,
      to,
      by: req.user.id,
      at: new Date(),
      reason: to === 'closed' ? String(closingReason).trim() : undefined

    });
    await ticket.save();

    const populated = await Ticket.findById(ticket._id)
      .populate('userId', 'username email')
      .populate('assignee', 'username email')
      .populate('statusHistory.by', 'username email');
    return res.status(200).json({ message: 'Ticket status updated', ticket: populated });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update ticket status' });
  }
});


//POST /api/tickets/comment/:id - เพิ่ม Comment ใน Ticket
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const { comment = null, attachments = [] } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const isOwner = ticket.userId && String(ticket.userId) === String(req.user.id);
    const isAssignee = ticket.assignee && String(ticket.assignee) === String(req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAssignee && !isAdmin) {
      return res.status(403).json({ 
        message: 'Unauthorized to add attachments',
        permissions: { isOwner, isAssignee, isAdmin } // Attach permissions to the response
      });
    }

    const att = Array.isArray(attachments) ? attachments.map(a => {
      if (!a) return null;
      const name = a.name || 'file';
      const url = a.url || '';
      if (!url) return null;
      const mt = a.mimeType || mime.lookup(a.name || a.url) || 'application/octet-stream';
      const size = typeof a.size === 'number' ? a.size : 0;
      return { name, url, mimeType: String(mt), size };
    }).filter(Boolean) : [];

    const newComment = {
      userId: req.user.id,
      comment: comment === undefined ? null : comment, // ถ้า undefined ให้เป็น null
      attachments: att
    };
    ticket.comments.push(newComment);
    await ticket.save();
    const populated = await Ticket.findById(req.params.id)
          .populate('userId', 'username email')
          .populate('assignee', 'username email')
          .populate('comments.userId', 'username');
    res.status(201).json({ 
      message: 'Comment added', 
      ticket: populated,
      permissions: { isOwner, isAssignee, isAdmin } // Attach permissions to the response
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add comment' });
  }

});

// GET /api/tickets/:id - ดู Ticket ตาม ID (ลูกค้าเห็นของตัวเอง)
router.get('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('userId', 'username email')
      .populate('assignee', 'username email')
      .populate('comments.userId', 'username');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const isOwner = ticket.userId && ticket.userId._id ? 
                   ticket.userId._id.toString() === req.user.id : 
                   ticket.userId.toString() === req.user.id;
    
    const isAssignee = ticket.assignee && ticket.assignee._id ?
                      ticket.assignee._id.toString() === req.user.id :
                      ticket.assignee && ticket.assignee.toString() === req.user.id;
    
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin && !isAssignee) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json(ticket);
  } catch (err) {
    console.error('Error fetching ticket:', err);
    res.status(500).json({ message: 'Failed to fetch ticket' });
  }
});

// PUT /api/tickets/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket || ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { title, description, category, priority, status } = req.body;
    ticket.title = title || ticket.title;
    ticket.description = description || ticket.description;
    ticket.category = category || ticket.category;
    ticket.priority = priority || ticket.priority;
    ticket.status = status || ticket.status;
    ticket.updatedAt = Date.now();

    await ticket.save();
    res.status(200).json({ message: 'Ticket updated', ticket });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update ticket' });
  }
});

// DELETE /api/tickets/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket || ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await Ticket.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Ticket deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete ticket' });
  }
});

router.patch('/:id/assign', authenticate , isAdmin ,async(req, res) => {
  const { assigneeId, department } = req.body;

  const allow = ['technical', 'billing', 'sales', 'support', 'other'];

  if (department && !allow.includes(department)) {
    return res.status(400).json({ message: 'Invalid department' });
  };

  const update = {};
  if (assigneeId !== undefined) update.assignee = assigneeId || null;
  if (department !== undefined) update.department = department || null;

  try {
    const Update = await Ticket.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    )
    .populate('userId', 'username email')
    .populate('assignee', 'username email')
    .populate('comments.userId', 'username');

    if (!Update) return res.status(404).json({ message: 'Ticket not found' });
    return res.status(200).json({ message: 'Ticket updated', ticket: Update });

  } catch(err) {
    res.status(500).json({ message: 'Failed to assign ticket' });
  }

});

module.exports = router;
