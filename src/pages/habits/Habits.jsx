import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Plus, MoreVertical, Pencil, Trash2, X, Check, Flame, ListChecks } from 'lucide-react';
import { useData } from '../../context/DataContext';
import './Habits.css';

import * as Icons from 'lucide-react';

const ICON_OPTIONS = [
  'Sunrise', 'Droplet', 'Book', 'Dumbbell', 'GraduationCap', 'PenLine', 'BookOpen', 'HandHeart',
  'Landmark', 'Activity', 'Heart', 'Coins', 'Target', 'Clock', 'Moon',
  'Sun', 'Brain', 'Smile', 'Salad', 'Music',
  'Leaf', 'Pill', 'Smartphone', 'MoonStar', 'Coffee', 'Zap'
];

const ALL_CATEGORIES = ['All', 'Morning', 'Health', 'Learning', 'Wellness', 'Islamic', 'Productivity', 'Finance', 'Custom'];

/* ========================================
   Habit Modal (Add / Edit)
   ======================================== */
function HabitModal({ isOpen, onClose, onSave, initialData, categories }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [category, setCategory] = useState(initialData?.category || categories[0]);
  const [icon, setIcon] = useState(initialData?.icon || '🎯');

  useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || '');
      setCategory(initialData?.category || categories[0]);
      setIcon(initialData?.icon || '🎯');
    }
  }, [isOpen, initialData, categories]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), category, icon });
    onClose();
  };

  if (!isOpen) return null;

  const isEdit = !!initialData;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{isEdit ? 'Edit Habit' : 'New Habit'}</h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="habit-form-group">
          <label className="habit-form-label">Habit Name</label>
          <input
            className="input"
            type="text"
            placeholder="e.g. Membaca 10 halaman buku"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        <div className="habit-form-group">
          <label className="habit-form-label">Category</label>
          <select
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="habit-form-group">
          <label className="habit-form-label">Icon</label>
          <div className="emoji-picker-grid">
            {ICON_OPTIONS.map((iconName) => {
              const IconComponent = Icons[iconName] || Icons.Target;
              return (
                <button
                  key={iconName}
                  type="button"
                  className={`emoji-picker-btn${icon === iconName ? ' selected' : ''}`}
                  onClick={() => setIcon(iconName)}
                  title={iconName}
                >
                  <IconComponent size={20} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!title.trim()}
          >
            {isEdit ? 'Save Changes' : 'Add Habit'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ========================================
   Delete Confirmation Modal
   ======================================== */
function DeleteModal({ isOpen, onClose, onConfirm, habitName }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Delete Habit</h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <p className="delete-confirm-text">
          Are you sure you want to delete <span className="delete-confirm-name">"{habitName}"</span>? This action cannot be undone and your streak data will be lost.
        </p>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ========================================
   Single Habit Item
   ======================================== */
function HabitItem({ habit, isCompleted, onToggle, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const getCategoryTagClass = (category) => {
    switch (category) {
      case 'Islamic': return 'tag tag-secondary';
      case 'Health': return 'tag tag-primary';
      case 'Morning': return 'tag tag-accent';
      case 'Learning': return 'tag tag-primary';
      case 'Wellness': return 'tag tag-secondary';
      case 'Productivity': return 'tag tag-accent';
      case 'Finance': return 'tag tag-accent';
      default: return 'tag tag-primary';
    }
  };

  return (
    <div className={`habit-item${isCompleted ? ' completed' : ''}`}>
      <div
        className={`checkbox${isCompleted ? ' checked' : ''}`}
        onClick={onToggle}
        role="checkbox"
        aria-checked={isCompleted}
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onToggle()}
      >
        {isCompleted && <Check size={16} strokeWidth={3} />}
      </div>

      <div className="habit-item-icon text-primary">
        {(() => {
          const IconComp = Icons[habit.icon] || Icons.Target;
          return <IconComp size={22} />;
        })()}
      </div>

      <div className="habit-item-info">
        <div className="habit-item-title">{habit.title}</div>
        <div className="habit-item-meta">
          <span className={getCategoryTagClass(habit.category)}>{habit.category}</span>
          {habit.streak > 0 && (
            <span className="habit-streak">
              <Flame size={14} /> {habit.streak} day{habit.streak !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      <div className="habit-actions-wrapper" ref={menuRef}>
        <button className="btn-icon" onClick={() => setMenuOpen(!menuOpen)}>
          <MoreVertical size={18} />
        </button>
        {menuOpen && (
          <div className="habit-actions-menu">
            <button onClick={() => { onEdit(); setMenuOpen(false); }}>
              <Pencil size={16} /> Edit
            </button>
            <button className="danger" onClick={() => { onDelete(); setMenuOpen(false); }}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ========================================
   Main Habits Page
   ======================================== */
export default function Habits() {
  const {
    profile,
    todayLogs,
    toggleHabitLog,
    addHabit,
    editHabit,
    deleteHabit,
    HABIT_CATEGORIES,
  } = useData();

  const habits = profile.habits;
  const habitLogs = todayLogs.habits;

  const [activeCategory, setActiveCategory] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deletingHabit, setDeletingHabit] = useState(null);

  const filteredHabits = useMemo(() => {
    if (activeCategory === 'All') return habits;
    return habits.filter((h) => h.category === activeCategory);
  }, [habits, activeCategory]);

  const completedCount = useMemo(() => {
    return habits.filter((h) => habitLogs[h.id]).length;
  }, [habits, habitLogs]);

  const totalCount = habits.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleAddHabit = useCallback((data) => {
    addHabit(data);
  }, [addHabit]);

  const handleEditHabit = useCallback((data) => {
    if (editingHabit) {
      editHabit(editingHabit.id, data);
      setEditingHabit(null);
    }
  }, [editingHabit, editHabit]);

  const handleDeleteHabit = useCallback(() => {
    if (deletingHabit) {
      deleteHabit(deletingHabit.id);
      setDeletingHabit(null);
    }
  }, [deletingHabit, deleteHabit]);

  return (
    <div className="page animate-in">
      {/* Page Header */}
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Daily Habits</h1>
          <p className="text-secondary">Build consistency, one day at a time</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} /> New Habit
        </button>
      </div>

      {/* Today's Progress Card */}
      <div className="card mb-6">
        <div className="habits-progress-summary">
          <div
            className="habits-progress-ring"
            style={{ '--progress': progressPercent }}
          >
            <div className="habits-progress-ring-inner">
              {progressPercent}%
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="flex items-center gap-2">
                <ListChecks size={20} className="text-primary" />
                Today's Progress
              </h3>
              <span className="text-sm font-semibold text-secondary">
                {completedCount} / {totalCount}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-tertiary mt-2">
              {completedCount === totalCount && totalCount > 0
                ? '🎉 All habits completed! Amazing discipline!'
                : `${totalCount - completedCount} habit${totalCount - completedCount !== 1 ? 's' : ''} remaining for today`}
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="habits-filter-bar mb-6">
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`habits-filter-pill${activeCategory === cat ? ' active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Habits List */}
      {filteredHabits.length === 0 ? (
        <div className="empty-state">
          <ListChecks size={48} />
          <h3 className="mb-2 mt-4">No habits found</h3>
          <p className="text-secondary text-sm">
            {activeCategory === 'All'
              ? 'Start by adding your first habit!'
              : `No habits in the "${activeCategory}" category yet.`}
          </p>
        </div>
      ) : (
        <div className="habits-list">
          {filteredHabits.map((habit) => (
            <HabitItem
              key={habit.id}
              habit={habit}
              isCompleted={!!habitLogs[habit.id]}
              onToggle={() => toggleHabitLog(habit.id)}
              onEdit={() => setEditingHabit(habit)}
              onDelete={() => setDeletingHabit(habit)}
            />
          ))}
        </div>
      )}

      {/* Add Habit Modal */}
      <HabitModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddHabit}
        initialData={null}
        categories={HABIT_CATEGORIES}
      />

      {/* Edit Habit Modal */}
      <HabitModal
        isOpen={!!editingHabit}
        onClose={() => setEditingHabit(null)}
        onSave={handleEditHabit}
        initialData={editingHabit}
        categories={HABIT_CATEGORIES}
      />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={!!deletingHabit}
        onClose={() => setDeletingHabit(null)}
        onConfirm={handleDeleteHabit}
        habitName={deletingHabit?.title || ''}
      />
    </div>
  );
}
