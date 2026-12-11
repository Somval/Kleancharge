import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/ui.jsx'
import { useStore } from '../../context/StoreContext.jsx'

import '../../styles/sections.css'

export const Shell = ({ title, sub, children }) => (
  <main className="auth"><div className="authcard"><Logo /><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}{children}</div></main>
)
