import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function StoreLayout() {
  const [search, setSearch] = useState('');
  return (
    <>
      <Navbar search={search} onSearchChange={setSearch} />
      <Outlet context={{ search }} />
    </>
  );
}
