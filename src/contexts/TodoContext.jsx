import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';

const TodoContext = createContext();

export function useTodos() {
  return useContext(TodoContext);
}

export function TodoProvider({ children }) {
  const [todos, setTodos] = useState([]);
  const [guestTodos, setGuestTodos] = useState([]);
  const { currentUser } = useAuth();

  // Load guest todos from localStorage on initial render
  useEffect(() => {
    const savedGuestTodos = localStorage.getItem('guestTodos');
    if (savedGuestTodos) {
      setGuestTodos(JSON.parse(savedGuestTodos));
    }
  }, []);

  // Save guest todos to localStorage whenever they change
  useEffect(() => {
    if (!currentUser) {
      localStorage.setItem('guestTodos', JSON.stringify(guestTodos));
    }
  }, [guestTodos, currentUser]);

  // Add todo
  const addTodo = async (todoData) => {
    const { text, dueDate, dueTime } = todoData;
    
    if (currentUser) {
      try {
        await addDoc(collection(db, 'todos'), {
          text,
          dueDate,
          dueTime,
          completed: false,
          createdAt: new Date(),
          userId: currentUser.uid
        });
      } catch (error) {
        console.error('Error adding todo:', error);
      }
    } else {
      const newTodo = {
        id: Date.now().toString(),
        text,
        dueDate,
        dueTime,
        completed: false,
        createdAt: new Date()
      };
      setGuestTodos(prev => [...prev, newTodo]);
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id) => {
    if (currentUser) {
      try {
        const todoRef = doc(db, 'todos', id);
        const todo = todos.find(t => t.id === id);
        await updateDoc(todoRef, { completed: !todo.completed });
      } catch (error) {
        console.error('Error updating todo:', error);
      }
    } else {
      setGuestTodos(prev => 
        prev.map(todo => 
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    }
  };

  // Delete todo
  const deleteTodo = async (id) => {
    if (currentUser) {
      try {
        await deleteDoc(doc(db, 'todos', id));
      } catch (error) {
        console.error('Error deleting todo:', error);
      }
    } else {
      setGuestTodos(prev => prev.filter(todo => todo.id !== id));
    }
  };

  // Load user's todos from Firestore
  useEffect(() => {
    if (currentUser) {
      const q = query(
        collection(db, 'todos'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const todosData = [];
        querySnapshot.forEach((doc) => {
          todosData.push({ id: doc.id, ...doc.data() });
        });
        setTodos(todosData);
      });

      return () => unsubscribe();
    } else {
      setTodos(guestTodos);
    }
  }, [currentUser, guestTodos]);

  const value = {
    todos: currentUser ? todos : guestTodos,
    addTodo,
    toggleTodo,
    deleteTodo,
    isAuthenticated: !!currentUser
  };

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  );
}