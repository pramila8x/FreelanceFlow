// Serialize writes in this single Node process so two overlapping requests
// cannot both pass the same balance or relationship check.
// A multi-instance deployment would require database-level transactions/locking.
let queue = Promise.resolve();
export function serializeWrite(handler) {
  return (req,res) => {
    const task = queue.then(() => handler(req,res));
    queue = task.catch(() => {});
    return task;
  };
}
