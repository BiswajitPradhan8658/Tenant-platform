import './Layout.css';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Notification from './Notification';

export const Layout = ({ children }) => {
  return (
    <div className="layout">
      <Navbar />
      <div className="layout-container">
        <Sidebar />
        <main className="layout-content">
          {children}
        </main>
      </div>
      <Notification />
    </div>
  );
};

export default Layout;
