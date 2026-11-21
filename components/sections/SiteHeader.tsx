'use client'

import { useState } from 'react'
import Header from './Header'

// The site header for server-rendered pages, which can't hold the header's state themselves
export default function SiteHeader() {
  const [showAddress, setShowAddress] = useState(false)
  return <Header showAddress={showAddress} setShowAddress={setShowAddress} />
}
