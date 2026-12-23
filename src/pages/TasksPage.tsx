import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { getRelativeDateKey } from '../data/seedData';
import { SUBJECTS, type Priority, type Subject, type TaskItem } from '../types/focusflow';

type StatusFilter = 'all' | 'active' | 'completed';

const PRIORITY_TEXT_CLASS: Record<Priority, string> = {
  High: 'text-rose-600 dark:text-rose-400',
  Medium: 'text-amber-600 dark:text-amber-400',
  Low: 'text-slate-500 dark:text-slate-400',
};

export function TasksPage() {
  const { state, addTask, updateTask, deleteTask, toggleTaskComplete } = useFocusFlow();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Mathematics');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [deadline, setDeadline] = useState(getRelativeDateKey(0));
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [notes, setNotes] = useState('');

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setSubject('Mathematics');
    setPriority('Medium');
    setDeadline(getRelativeDateKey(0));
    setEstimatedMinutes(45);
    setNotes('');
    setModalOpen(true);
  };

  const openEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setTitle(task.title);
    setSubject(task.subject);
    setPriority(task.priority);
    setDeadline(task.deadline);
    setEstimatedMinutes(task.estimatedMinutes);
    setNotes(task.notes ?? '');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTask) {
      updateTask(editingTask.id, {
        title: title.trim(),
        subject,
        priority,
        deadline,
        estimatedMinutes: Math.max(5, estimatedMinutes),
        notes: notes.trim() || undefined,
      });
    } else {
      addTask({
        title: title.trim(),
        subject,
        priority,
        deadline,
        estimatedMinutes: Math.max(5, estimatedMinutes),
        notes: notes.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  const filteredTasks = useMemo(() => {
    return state.tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (subjectFilter !== 'All' && task.subject !== subjectFilter) return false;
      if (
        searchQuery.trim() &&
        !task.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !task.subject.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.tasks, statusFilter, subjectFilter, searchQuery]);

  const completedCount = state.tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {completedCount} of {state.tasks.length} tasks completed
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium shadow-sm transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 self-start">
          {(['all', 'active', 'completed'] as StatusFilter[]).map((key) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#1A2444] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as Subject | 'All')}
            aria-label="Filter by subject"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
          >
            <option value="All">All Subjects</option>
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No tasks match your current filters.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#456BFF] text-white text-xs font-medium hover:bg-[#3558EE] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create New Task
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <AnimatePresence initial={false}>
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 sm:px-6 flex items-start sm:items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => toggleTaskComplete(task.id)}
                      aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-[#456BFF] text-white border border-[#456BFF]'
                          : 'border border-slate-300 dark:border-slate-600 hover:border-[#456BFF]'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5" />}
                    </motion.button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold transition-colors ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{task.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${PRIORITY_TEXT_CLASS[task.priority]}`}>
                          {task.priority} priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Due {task.deadline}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{task.estimatedMinutes}m est.</span>
                      </div>
                      {task.notes && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      aria-label="Edit task"
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add / Edit Task Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#121931] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {editingTask ? 'Edit Task' : 'New Task'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="task-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Task Title
                  </label>
                  <input
                    id="task-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Complete Organic Chemistry Lab Report"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="task-subject" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Subject
                    </label>
                    <select
                      id="task-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value as Subject)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                    >
                      {SUBJECTS.map((subj) => (
                        <option key={subj} value={subj}>
                          {subj}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="task-priority" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Priority
                    </label>
                    <select
                      id="task-priority"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="task-deadline" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Deadline
                    </label>
                    <input
                      id="task-deadline"
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                    />
                  </div>

                  <div>
                    <label htmlFor="task-est" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Estimated Minutes
                    </label>
                    <input
                      id="task-est"
                      type="number"
                      min={5}
                      max={360}
                      value={estimatedMinutes}
                      onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="task-notes" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Notes (optional)
                  </label>
                  <textarea
                    id="task-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Key pages, rubric notes, or reminders..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40 resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium transition-colors"
                  >
                    {editingTask ? 'Save Changes' : 'Create Task'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
