'use client';

import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { CheckSquare } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Todo } from '@/components/Todo';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { auth, db } from '@/lib/firebase';

type Todo = {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: Date;
  description?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
  createdAt: Date;
};

export default function TodosPage() {
  const [user] = useAuthState(auth);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'dueDate'>('createdAt');
  const [searchQuery, setSearchQuery] = useState('');
  const [addingTodo, setAddingTodo] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, [user, filter, sortBy]);

  const fetchTodos = async () => {
    if (!user) return;

    try {
      setLoading(true);

      let todoQuery;

      if (filter === 'active') {
        todoQuery = query(
          collection(db, 'users', user.uid, 'todos'),
          where('completed', '==', false),
          orderBy(sortBy, 'asc')
        );
      } else if (filter === 'completed') {
        todoQuery = query(
          collection(db, 'users', user.uid, 'todos'),
          where('completed', '==', true),
          orderBy(sortBy, 'asc')
        );
      } else {
        todoQuery = query(collection(db, 'users', user.uid, 'todos'), orderBy(sortBy, 'asc'));
      }

      const snapshot = await getDocs(todoQuery);
      const fetchedTodos = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        dueDate: doc.data().dueDate?.toDate(),
      })) as Todo[];

      setTodos(fetchedTodos);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching todos:', error);
      setLoading(false);
    }
  };

  const addTodo = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !newTodoTitle.trim()) return;

    try {
      setAddingTodo(true);

      await addDoc(collection(db, 'users', user.uid, 'todos'), {
        title: newTodoTitle.trim(),
        completed: false,
        createdAt: serverTimestamp(),
      });

      setNewTodoTitle('');
      await fetchTodos();
    } catch (error) {
      console.error('Error adding todo:', error);
    } finally {
      setAddingTodo(false);
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (searchQuery) {
      return (
        todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    return true;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(todo => todo.completed).length,
    active: todos.filter(todo => !todo.completed).length,
  };

  if (loading && !todos.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">Loading your todos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-200 to-amber-200 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          Todos
        </h1>
        <Link href="/app/todos/new">
          <Button
            variant="primary"
            className="flex items-center gap-2 bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Todo
          </Button>
        </Link>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Search todos..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filter}
              onChange={e => setFilter(e.target.value as 'all' | 'active' | 'completed')}
              className="px-4 py-2 rounded-lg bg-white/80 dark:bg-white/10 border border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20 text-teal-700 dark:text-teal-200 focus:ring-2 focus:ring-teal-300/20 dark:focus:ring-teal-300/10"
            >
              <option value="all">All Todos</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as 'createdAt' | 'dueDate')}
              className="px-4 py-2 rounded-lg bg-white/80 dark:bg-white/10 border border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20 text-teal-700 dark:text-teal-200 focus:ring-2 focus:ring-teal-300/20 dark:focus:ring-teal-300/10"
            >
              <option value="createdAt">Sort by Created Date</option>
              <option value="dueDate">Sort by Due Date</option>
            </select>
          </div>
        </div>

        {/* Quick Add Form */}
        <form onSubmit={addTodo} className="flex gap-2">
          <Input
            type="text"
            placeholder="Add a quick todo..."
            value={newTodoTitle}
            onChange={e => setNewTodoTitle(e.target.value)}
            className="flex-1 bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
          />
          <Button
            type="submit"
            disabled={addingTodo || !newTodoTitle.trim()}
            className="bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
          >
            {addingTodo ? 'Adding...' : 'Add Todo'}
          </Button>
        </form>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-teal-50 to-teal-100/80 dark:from-teal-900/40 dark:to-teal-800/30 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-teal-700/70 dark:text-teal-200/70 mb-3">
                Total Todos
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-teal-700 dark:text-teal-200">{stats.total}</p>
                <div className="p-2 bg-teal-200/50 dark:bg-teal-200/10 rounded-full">
                  <CheckSquare className="h-6 w-6 text-teal-700 dark:text-teal-200" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100/80 dark:from-amber-900/40 dark:to-amber-800/30 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-amber-700/70 dark:text-amber-200/70 mb-3">
                Active Todos
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-200">
                  {stats.active}
                </p>
                <div className="p-2 bg-amber-200/50 dark:bg-amber-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-amber-700 dark:text-amber-200"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/80 dark:from-emerald-900/40 dark:to-emerald-800/30 shadow-lg shadow-emerald-100/50 dark:shadow-emerald-900/30 hover:shadow-xl hover:shadow-emerald-100/60 dark:hover:shadow-emerald-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-emerald-700/70 dark:text-emerald-200/70 mb-3">
                Completed Todos
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-200">
                  {stats.completed}
                </p>
                <div className="p-2 bg-emerald-200/50 dark:bg-emerald-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-emerald-700 dark:text-emerald-200"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Todo List */}
        <div className="space-y-4">
          {filteredTodos.length > 0 ? (
            filteredTodos.map(todo => <Todo key={todo.id} todo={todo} onUpdate={fetchTodos} />)
          ) : (
            <div className="text-center py-8">
              <p className="text-teal-600/70 dark:text-teal-200/70">
                {searchQuery
                  ? 'No todos found matching your search'
                  : filter === 'completed'
                    ? 'No completed todos'
                    : filter === 'active'
                      ? 'No active todos'
                      : 'No todos yet'}
              </p>
              <Link href="/app/todos/new">
                <Button
                  variant="text"
                  className="mt-2 text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                >
                  Create your first todo
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
