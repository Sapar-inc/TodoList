import type { ChangeEvent } from 'react';
import { useEffect, useState } from 'react';

type Todo = {
  id: number;
  text: string;
  deadline: string;
  completed: boolean;
};

const TEN_SECOND = 10000;
const SECOND_INDEX = 2;

const TodoList = () => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const stored = localStorage.getItem('todos');

    return stored ? JSON.parse(stored) : [];
  });

  const [text, setText] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');

  const inputValue = (e: ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
  };

  const inputDate = (e: ChangeEvent<HTMLInputElement>) => {
    setDeadline(e.target.value);
  };

  const addTodo = () => {
    if (!text.trim()) {
      setError('Поле не введено');

      return;
    }

    setError('');

    const newTodo: Todo = {
      id: Date.now(),
      text,
      deadline,
      completed: false,
    };

    const updated = [...todos, newTodo];

    setTodos(updated);
    localStorage.setItem('todos', JSON.stringify(updated));
  };

  const removeTodo = (id: number) => {
    const confirmDelete = window.confirm('Вы уверены, что хотите удалить задачу?');

    if (!confirmDelete) {
      return;
    }

    const updated = todos.filter((item) => item.id !== id);

    setTodos(updated);
    localStorage.setItem('todos', JSON.stringify(updated));
  };

  const toggleCompleted = (id: number) => {
    const updated = todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));

    setTodos(updated);
    localStorage.setItem('todos', JSON.stringify(updated));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const filtered = todos.filter((todo) => {
        if (!todo.deadline) {
          return true;
        }

        return new Date(todo.deadline) > new Date();
      });

      if (filtered.length !== todos.length) {
        setTodos(filtered);
        localStorage.setItem('todos', JSON.stringify(filtered));
      }
    }, TEN_SECOND);

    return () => clearInterval(interval);
  }, [todos]);

  const formatDeadline = (isoString: string): string => {
    if (!isoString) {
      return 'Без срока';
    }

    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(SECOND_INDEX, '0');
    const month = String(date.getMonth() + 1).padStart(SECOND_INDEX, '0');
    const year = String(date.getFullYear()).slice(-SECOND_INDEX);
    const hours = String(date.getHours()).padStart(SECOND_INDEX, '0');
    const minutes = String(date.getMinutes()).padStart(SECOND_INDEX, '0');

    return `до дата: ${day}.${month}.${year} время: ${hours}:${minutes}`;
  };

  const renderList = () => {
    if (todos.length === 0) {
      return <p className="todo-list-empty">Нет задач</p>;
    }

    return (
      <ul className="todo-list-ul">
        {todos.map((item) => (
          <li key={item.id} className="todo-list-li">
            <span className={`todo-list-text ${item.completed ? 'todo-list-text-done' : ''}`}>
              {item.text}
              {' '}
              —
              {formatDeadline(item.deadline)}
            </span>
            <button className="todo-list-btn-toggle" onClick={() => toggleCompleted(item.id)}>
              {item.completed ? 'Не выполнено' : 'Выполнено'}
            </button>
            <button className="todo-list-btn-remove" onClick={() => removeTodo(item.id)}>
              Удалить
            </button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="todo-list">
      <h1>TODO LIST</h1>
      <input
        className="todo-list-input-text"
        onChange={inputValue}
        placeholder="Введи задачу"
        type="text"
        value={text}
      />
      <input
        className="todo-list-input-date"
        onChange={inputDate}
        type="datetime-local"
        value={deadline}
      />
      <button className="todo-list-btn-add" onClick={addTodo}>
        Добавить
      </button>
      {error && <p className="todo-list-error">{error}</p>}
      {renderList()}
      {todos.length > 0 ? (
        <p>
          список задач
          {todos.length}
        </p>
      ) : null}
    </div>
  );
};

export default TodoList;
