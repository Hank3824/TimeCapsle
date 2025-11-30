import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Todo, TimePhase } from '../types';
import { Check, Plus, Trash2 } from 'lucide-react';

interface TodoListProps {
  phase: TimePhase;
  onUpdateCount: (count: number) => void;
}

const TodoList: React.FC<TodoListProps> = ({ phase, onUpdateCount }) => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('timecapsule_todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem('timecapsule_todos', JSON.stringify(todos));
    onUpdateCount(todos.filter(t => !t.done).length);
  }, [todos, onUpdateCount]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newTodo: Todo = {
      id: Date.now().toString(),
      text: input,
      done: false,
      createdAt: Date.now(),
    };
    setTodos([newTodo, ...todos]);
    setInput('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const isDark = phase === TimePhase.NIGHT;

  return (
    <div className="h-full flex flex-col">
      <form onSubmit={addTodo} className="mb-4 relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new memory..."
          className={`w-full px-4 py-3 rounded-xl outline-none transition-colors
            ${isDark 
              ? 'bg-white/10 text-white placeholder-white/40 border border-white/20 focus:bg-white/20' 
              : 'bg-white/40 text-slate-800 placeholder-slate-500 border border-white/40 focus:bg-white/60'
            }`}
        />
        <button 
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-white/20 transition-colors"
        >
          <Plus size={20} className={isDark ? 'text-white' : 'text-slate-700'} />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-1">
        <AnimatePresence initial={false}>
          {todos.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 0.5 }}
              className={`text-center py-8 ${isDark ? 'text-white' : 'text-slate-500'}`}
            >
              No tasks for today.
            </motion.div>
          )}
          {todos.map((todo) => (
            <motion.div
              key={todo.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`group flex items-center justify-between p-3 rounded-xl border backdrop-blur-sm transition-all
                ${todo.done ? 'opacity-50' : 'opacity-100'}
                ${isDark 
                  ? 'bg-white/5 border-white/10 hover:bg-white/10' 
                  : 'bg-white/30 border-white/30 hover:bg-white/50'
                }
              `}
            >
              <div className="flex items-center gap-3 flex-1 overflow-hidden">
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-colors
                    ${todo.done 
                      ? (isDark ? 'bg-green-500/50 border-green-500' : 'bg-green-500 border-green-500')
                      : (isDark ? 'border-white/40 hover:border-white' : 'border-slate-400 hover:border-slate-600')
                    }
                  `}
                >
                  {todo.done && <Check size={12} className="text-white" />}
                </button>
                <span 
                  className={`truncate ${todo.done ? 'line-through' : ''} ${isDark ? 'text-white' : 'text-slate-800'}`}
                >
                  {todo.text}
                </span>
              </div>
              <button
                onClick={() => deleteTodo(todo.id)}
                className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg
                  ${isDark ? 'hover:bg-red-500/20 text-red-300' : 'hover:bg-red-500/10 text-red-500'}
                `}
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TodoList;