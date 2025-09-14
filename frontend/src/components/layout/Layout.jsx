import { Outlet, Link } from 'react-router-dom';
import TopBar from '../TopBar.jsx';

export default function Layout() {
  return (
    <div>
      <TopBar/>
      <div className="p-8">
        <Outlet />
      </div>
      
    </div>
  );
}