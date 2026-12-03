import { NavLink } from 'react-router';
export default function Nav() {
  return (
    <nav className="nav" aria-label="Main navigation">
      <ul>
        <li>
          <NavLink to="/" end> Main</NavLink>
        </li>
        <li>
          <NavLink to="/top">Top</NavLink>
        </li>
        <li>
          <NavLink to="/about">About</NavLink>
        </li>
      </ul>
    </nav>
  );
}