// controllers/dashboardSummary.js
const Ticket = require('../models/Ticket');
const { buildSafeRange } = require('../utils/timeRange');

/**
 * GET /api/dashboard/summary?from&to&tz
 */
exports.getDashboardSummary = async (req, res) => {
  try {
    // 1) สร้างช่วงเวลา + tz ปลอดภัย
    const { from, to, tz } = buildSafeRange({
      from: req.query.from,
      to: req.query.to,
      tz: req.query.tz
    });

    // 2) RBAC filter
    const baseMatch = {};
    if (req.user?.role === 'agent') {
      baseMatch.assignee = req.user.id;
    } else if (req.user?.role === 'customer') {
      baseMatch.userId = req.user.id;
    }
    // admin ไม่ต้องกรองเพิ่ม

    // 3) pipeline แยกเป็น facet (ยิงครั้งเดียว ได้หลายชุด)
    //    - ส่วนภาพรวมปัจจุบัน = match ด้วย baseMatch
    //    - ส่วนรายวัน = match เพิ่มจากช่วงเวลา (createdAt/closedAt)
    const pipeline = [
      { $match: baseMatch },

      {
        $facet: {
          // 3.1 summary สถานะปัจจุบัน
          summary: [
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ],

          // 3.2 byPriority
          byPriority: [
            { $group: { _id: '$priority', count: { $sum: 1 } } },
            { $project: { _id: 0, priority: '$_id', count: 1 } },
            { $sort: { priority: 1 } }
          ],

          // 3.3 byDepartment
          byDepartment: [
            { $group: { _id: { $ifNull: ['$department', 'other'] }, count: { $sum: 1 } } },
            { $project: { _id: 0, department: '$_id', count: 1 } },
            { $sort: { department: 1 } }
          ],

          // 3.4 daily created ในช่วงเวลา
          createdDaily: [
            { $match: { createdAt: { $gte: from, $lte: to } } },
            {
              $group: {
                _id: {
                  $dateTrunc: { date: '$createdAt', unit: 'day', timezone: tz } // ต้อง MongoDB 5+
                },
                count: { $sum: 1 }
              }
            },
            { $project: { _id: 0, date: '$_id', created: '$count' } },
            { $sort: { date: 1 } }
          ],

          // 3.5 daily closed ในช่วงเวลา
          // หมายเหตุ: ต้องมีฟิลด์ closedAt ถูกตั้งตอนปิด ticket
          closedDaily: [
            { $match: { closedAt: { $gte: from, $lte: to } } },
            {
              $group: {
                _id: {
                  $dateTrunc: { date: '$closedAt', unit: 'day', timezone: tz }
                },
                count: { $sum: 1 }
              }
            },
            { $project: { _id: 0, date: '$_id', closed: '$count' } },
            { $sort: { date: 1 } }
          ]
        }
      }
    ];

    const [result] = await Ticket.aggregate(pipeline);

    // 4) สร้าง summary แบบง่ายจากผล group
    const summaryCounts = { total: 0, open: 0, in_progress: 0, closed: 0 };
    for (const row of (result.summary || [])) {
      summaryCounts.total += row.count;
      if (row._id === 'open') summaryCounts.open = row.count;
      if (row._id === 'in_progress') summaryCounts.in_progress = row.count;
      if (row._id === 'closed') summaryCounts.closed = row.count;
    }

    // 5) รวม daily ให้เป็นแกนเดียว (เติมวันที่หายเป็น 0)
    const dayMap = new Map(); // key: YYYY-MM-DD, val: { date, created, closed }
    const toISODate = (d) => new Date(d).toISOString().slice(0, 10);

    // เติม created
    for (const r of (result.createdDaily || [])) {
      const key = toISODate(r.date);
      dayMap.set(key, { date: key, created: r.created || 0, closed: 0 });
    }
    // ผสาน closed
    for (const r of (result.closedDaily || [])) {
      const key = toISODate(r.date);
      const prev = dayMap.get(key) || { date: key, created: 0, closed: 0 };
      prev.closed = r.closed || 0;
      dayMap.set(key, prev);
    }

    // เติมช่องว่างของวัน (ให้กราฟต่อเนื่อง)
    const ONE_DAY = 24 * 60 * 60 * 1000;
    const fromDay = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
    const toDay = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()));
    for (let t = fromDay.getTime(); t <= toDay.getTime(); t += ONE_DAY) {
      const key = new Date(t).toISOString().slice(0, 10);
      if (!dayMap.has(key)) dayMap.set(key, { date: key, created: 0, closed: 0 });
    }
    const daily = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    // 6) ตอบกลับ
    res.json({
      summary: summaryCounts,
      byPriority: result.byPriority || [],
      byDepartment: result.byDepartment || [],
      daily,
      range: { from: from.toISOString(), to: to.toISOString(), tz },
      scope: req.user?.role || 'unknown'
    });
  } catch (err) {
    console.error('[dashboard.summary] error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
