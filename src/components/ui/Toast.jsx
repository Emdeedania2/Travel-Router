'use client';

import { useEffect } from 'react';
import toast from 'react-hot-toast';

export default function Toast({ message, type = 'success' }) {
  useEffect(() => {
    if (type === 'success') toast.success(message);
    else if (type === 'error') toast.error(message);
    else toast(message);
  }, [message, type]);
  return null;
}