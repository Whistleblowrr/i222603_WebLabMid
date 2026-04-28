const Task = require('./models/Task');

/**
 * getStats()
 *
 * Runs a single aggregation pipeline on the Task collection that produces:
 * {
 *   total          : number   — total task count
 *   byStatus       : { pending, active, completed }
 *   byPriority     : { critical, high, medium }
 *   avgMinVolunteers: number  — mean of minVolunteers across all tasks
 *   totalAssigned  : number   — total volunteer slots filled
 *   completionRate : number   — % of tasks that are completed (0–100)
 * }
 */
async function getStats() {
  const pipeline = [
    {
      // ── Stage 1: Compute per-document flags ──────────────────────────────
      $addFields: {
        assignedCount: { $size: '$assignedVolunteers' },
        isCompleted:   { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
      },
    },
    {
      // ── Stage 2: Group everything into one summary document ──────────────
      $group: {
        _id: null,

        total:           { $sum: 1 },

        // Status breakdown
        pendingCount:    { $sum: { $cond: [{ $eq: ['$status',   'pending']   }, 1, 0] } },
        activeCount:     { $sum: { $cond: [{ $eq: ['$status',   'active']    }, 1, 0] } },
        completedCount:  { $sum: { $cond: [{ $eq: ['$status',   'completed'] }, 1, 0] } },

        // Priority breakdown
        criticalCount:   { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
        highCount:       { $sum: { $cond: [{ $eq: ['$priority', 'high']     }, 1, 0] } },
        mediumCount:     { $sum: { $cond: [{ $eq: ['$priority', 'medium']   }, 1, 0] } },

        // Volunteer usage
        avgMinVolunteers: { $avg: '$minVolunteers' },
        totalAssigned:    { $sum: '$assignedCount' },

        completedSum:    { $sum: '$isCompleted' },
      },
    },
    {
      // ── Stage 3: Shape the output ────────────────────────────────────────
      $project: {
        _id: 0,
        total: 1,
        byStatus: {
          pending:   '$pendingCount',
          active:    '$activeCount',
          completed: '$completedCount',
        },
        byPriority: {
          critical: '$criticalCount',
          high:     '$highCount',
          medium:   '$mediumCount',
        },
        avgMinVolunteers: { $round: ['$avgMinVolunteers', 1] },
        totalAssigned:    1,
        completionRate: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            {
              $round: [
                { $multiply: [{ $divide: ['$completedSum', '$total'] }, 100] },
                1,
              ],
            },
          ],
        },
      },
    },
  ];

  const result = await Task.aggregate(pipeline);

  // Return a sensible default when there are no tasks yet
  return result[0] ?? {
    total: 0,
    byStatus:   { pending: 0, active: 0, completed: 0 },
    byPriority: { critical: 0, high: 0, medium: 0 },
    avgMinVolunteers: 0,
    totalAssigned: 0,
    completionRate: 0,
  };
}

module.exports = getStats;
