'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Phone, MapPin, Mail, ChevronDown, Menu, X, Search, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import MapConfirmModal from '@/components/ui/MapConfirmModal'
import RollingYearCounter from '@/components/ui/RollingYearCounter'
import { builtCategoryVisibility, getCategoryVisibility } from '@/lib/category-visibility'
import { getCategoryNames } from '@/lib/category-names'
import { categoryHref } from '@/lib/catalog'
import { trackCall } from '@/lib/track'

interface HeaderProps {
  showAddress: boolean
  setShowAddress: (show: boolean) => void
}

export default function Header({ showAddress, setShowAddress }: HeaderProps) {
  const router = useRouter()
  const isHomePage = usePathname() === '/'
  const [isScrolled, setIsScrolled] = useState(false)
  const [showMapConfirm, setShowMapConfirm] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const [dynamicPageName, setDynamicPageName] = useState('Executive Desks')
  const [searchQuery, setSearchQuery] = useState('')
  // Start from the settings published at build time (the first HTML matches them), then
  // apply the live file once it loads
  const [categoryVisibility, setCategoryVisibility] = useState<any>(builtCategoryVisibility)
  const [showSearchBar, setShowSearchBar] = useState(builtCategoryVisibility.showSearchBar ?? true)
  const [categoryNames, setCategoryNames] = useState<any>(null)

  // Check if ANY category group is visible (for hiding hamburger when all are off)
  const hasAnyVisibleCategory =
    categoryVisibility.showDesksWorkstations !== false ||
    categoryVisibility.showCubicles !== false ||
    categoryVisibility.showSeating !== false ||
    categoryVisibility.showStorage !== false ||
    categoryVisibility.showConferenceMeeting !== false ||
    categoryVisibility.showReceptionLounge !== false

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    // Load category visibility settings and names
    const loadSettings = async () => {
      const [visibility, names] = await Promise.all([
        getCategoryVisibility(),
        getCategoryNames()
      ])
      setCategoryVisibility(visibility)
      setCategoryNames(names)
      // Check if search bar should be shown
      if (visibility.showSearchBar !== undefined) {
        setShowSearchBar(visibility.showSearchBar)
      }
    }
    loadSettings()
  }, [])

  useEffect(() => {
    // Load the dynamic page name from products.json
    const loadPageName = async () => {
      try {
        const response = await fetch('/products.json', { cache: 'no-store' })
        if (response.ok) {
          const data = await response.json()
          if (data.pageName) {
            setDynamicPageName(data.pageName)
          }
        }
      } catch (e) {
        console.log('Using default page name')
      }
    }
    loadPageName()
  }, [])

  return (
    <>
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900 shadow-xl">
      {/* Top Section with Logo, Search, and Action Buttons */}
      <div className="bg-slate-900">
        <div className="container mx-auto px-4 py-1">
          {/* Desktop Layout */}
          <div className="hidden md:flex items-center justify-between">
            {/* When navbar is hidden, show different layout */}
            {categoryVisibility.showNavBar === false ? (
              <>
                {/* Logo on left */}
                <Link href="/" className="flex-shrink-0">
                  <Image
                    src="/images/foxbuilt-logo.png"
                    alt="FoxBuilt Logo"
                    width={120}
                    height={45}
                    className="h-auto w-[120px]"
                  />
                </Link>

                {/* Center content */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-white text-2xl font-bold">FOXBUILT</span>
                    <span className="text-red-600 text-2xl font-bold">OFFICE</span>
                    <span className="text-blue-500 text-2xl font-bold">FURNITURE</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-white text-sm font-bold">EST.</span>
                    <RollingYearCounter year={1999} delay={3} duration={5} className="text-white text-sm font-bold ml-1" />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => { trackCall('header'); window.location.href = 'tel:+18018999406' }}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="Call us"
                    >
                      <Phone className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setShowMapConfirm(true)}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="View on map"
                    >
                      <MapPin className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="Send message"
                    >
                      <Mail className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                    className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs tracking-wider rounded flex items-center gap-1.5 transition-all"
                    aria-label="View catalog"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    CATALOG
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Original layout when navbar is shown */}
                {/* Small Logo and EST 1999 - Desktop only */}
                <div className="flex items-center gap-6">
                  <Link href="/" className="flex-shrink-0">
                    <Image
                      src="/images/foxbuilt-logo.png"
                      alt="FoxBuilt Logo"
                      width={120}
                      height={45}
                      className="h-auto w-[120px]"
                    />
                  </Link>
                  {/* Plain text, so it reads 1999 from the first frame */}
                  <span className="text-white text-xs font-bold">EST. 1999</span>
                </div>

                {/* Search Bar - Desktop (only show if enabled) */}
                {showSearchBar ? (
                  <div className="flex flex-1 max-w-xl mx-8">
                    <form onSubmit={(e) => {
                      e.preventDefault()
                      if (searchQuery.trim()) {
                        router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
                      }
                    }} className="relative w-full">
                      <input
                        type="text"
                        placeholder="Start your search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 pr-10 border border-gray-600 bg-slate-800 rounded-full focus:outline-none focus:border-red-500 text-white placeholder-gray-400"
                      />
                      <button 
                        type="submit"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                        aria-label="Search"
                      >
                        <Search className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="flex-1"></div>
                )}

                {/* Action Buttons - Desktop, with the number as text: most visits are on a desktop */}
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center space-x-2">
                    <a
                      href="tel:+18018999406"
                      onClick={() => trackCall('header')}
                      className="mr-2 text-xl font-bold text-white hover:text-red-400 whitespace-nowrap transition-colors"
                    >
                      (801) 899-9406
                    </a>
                    <button
                      onClick={() => { trackCall('header'); window.location.href = 'tel:+18018999406' }}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="Call us"
                    >
                      <Phone className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setShowMapConfirm(true)}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="View on map"
                    >
                      <MapPin className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="Send message"
                    >
                      <Mail className="w-5 h-5" />
                    </button>
                  </div>
                  {/* A real link: the flipbook further down on /, the catalog page elsewhere */}
                  <a
                    href={isHomePage ? '#catalog' : '/catalog'}
                    className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs tracking-wider rounded flex items-center gap-1.5 transition-all"
                    aria-label="View catalog"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    CATALOG
                  </a>
                </div>
              </>
            )}
          </div>

          {/* Mobile Layout */}
          <div className="md:hidden">
            {/* When navbar is hidden, show simplified mobile layout */}
            {categoryVisibility.showNavBar === false ? (
              <div className="flex items-center justify-between py-2">
                {/* Logo on left */}
                <Link href="/" className="flex-shrink-0">
                  <Image
                    src="/images/foxbuilt-logo.png"
                    alt="FoxBuilt Logo"
                    width={80}
                    height={30}
                    className="h-auto w-[80px]"
                  />
                </Link>

                {/* Center content */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1">
                    <span className="text-white text-xs font-bold">FOXBUILT</span>
                    <span className="text-red-600 text-xs font-bold">OFFICE</span>
                    <span className="text-blue-500 text-xs font-bold">FURNITURE</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-white text-[10px] font-bold">EST.</span>
                    <RollingYearCounter year={1999} delay={3} duration={5} className="text-white text-[10px] font-bold ml-0.5" />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { trackCall('header'); window.location.href = 'tel:+18018999406' }}
                      className="w-8 h-8 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="Call us"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowMapConfirm(true)}
                      className="w-8 h-8 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="View on map"
                    >
                      <MapPin className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                      className="w-8 h-8 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                      aria-label="Send message"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                    className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white font-bold text-[10px] tracking-wider rounded flex items-center gap-1 transition-all"
                    aria-label="View catalog"
                  >
                    <BookOpen className="w-3 h-3" />
                    CATALOG
                  </button>
                </div>
              </div>
            ) : (
              /* Original mobile layout when navbar is shown */
              <>
                <div className="flex flex-col gap-2">
                  {/* First row with menu, search, and buttons */}
                  <div className="flex items-center gap-2">
                  {/* Mobile Hamburger - Only show if nav is enabled AND categories exist */}
                  {categoryVisibility.showNavBar !== false && hasAnyVisibleCategory && (
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all flex-shrink-0"
                    aria-label="Menu"
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                  )}

                  {/* Search Bar - Mobile (only show if enabled) */}
                  {showSearchBar ? (
                    <form onSubmit={(e) => {
                      e.preventDefault()
                      if (searchQuery.trim()) {
                        router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
                        setMobileMenuOpen(false)
                      }
                    }} className="relative flex-1">
                      <input
                        type="text"
                        placeholder="Start your search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 pr-9 border border-gray-600 bg-slate-800 rounded-full focus:outline-none focus:border-red-500 text-white placeholder-gray-400 text-sm"
                      />
                      <button 
                        type="submit"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                        aria-label="Search"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    </form>
                  ) : (
                    <div className="flex-1"></div>
                  )}

                  {/* Action Buttons - Mobile (compact) */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => { trackCall('header'); window.location.href = 'tel:+18018999406' }}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                        aria-label="Call us"
                      >
                        <Phone className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setShowMapConfirm(true)}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                        aria-label="View on map"
                      >
                        <MapPin className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 text-white rounded-full flex items-center justify-center transition-all"
                        aria-label="Send message"
                      >
                        <Mail className="w-5 h-5" />
                      </button>
                    </div>
                    <a
                      href={isHomePage ? '#catalog' : '/catalog'}
                      className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white font-bold text-[10px] tracking-wider rounded flex items-center gap-1 transition-all"
                      aria-label="View catalog"
                    >
                      <BookOpen className="w-3 h-3" />
                      CATALOG
                    </a>
                  </div>
                </div>
                {/* EST 1999 moved to hero title */}
              </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Menu - Desktop Only */}
      {categoryVisibility.showNavBar !== false && (
      <nav className="hidden md:block bg-slate-800 border-b-4 border-red-600 relative">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center py-3">
              {/* Home Link - Only show when not on home page */}
              {!isHomePage && (
                <Link 
                  href="/" 
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6"
                >
                  Home
                </Link>
              )}

              {/* Every category, as photo tiles */}
              <Link
                href="/products"
                prefetch={false}
                className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6"
              >
                Products
              </Link>
              
              {/* Desks & Workstations Dropdown */}
              {categoryVisibility.showDesksWorkstations !== false && (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'desks' ? null : 'desks')}
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6 flex items-center"
                >
                  {categoryNames?.groups?.['desks-workstations'] || 'Desks & Workstations'}
                  <ChevronDown className={`ml-1 w-4 h-4 transition-transform ${activeDropdown === 'desks' ? 'rotate-180' : ''}`} />
                </button>
                {activeDropdown === 'desks' && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-md shadow-lg py-2 min-w-[250px] z-50">
                    <Link href="/products/office-desks" className="block px-4 py-2 font-semibold text-white hover:bg-slate-600 hover:text-red-500">All office desks</Link>
                    {categoryVisibility['executive-desks'] !== false && (
                      <Link href={categoryHref('executive-desks')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{dynamicPageName}</Link>
                    )}
                    {categoryVisibility['computer-desks'] !== false && (
                      <Link href={categoryHref('computer-desks')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['computer-desks'] || 'Computer Desks'}</Link>
                    )}
                    {categoryVisibility['standing-desks'] !== false && (
                      <Link href={categoryHref('standing-desks')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['standing-desks'] || 'Standing Desks'}</Link>
                    )}
                    {categoryVisibility['modular-benching'] !== false && (
                      <Link href={categoryHref('modular-benching')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['modular-benching'] || 'Modular Benching Systems'}</Link>
                    )}
                  </div>
                )}
              </div>
              )}

              {/* Cubicles Dropdown */}
              {categoryVisibility.showCubicles !== false && (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'cubicles' ? null : 'cubicles')}
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6 flex items-center"
                >
                  {categoryNames?.groups?.['cubicles'] || 'Cubicles'}
                  <ChevronDown className={`ml-1 w-4 h-4 transition-transform ${activeDropdown === 'cubicles' ? 'rotate-180' : ''}`} />
                </button>
                {activeDropdown === 'cubicles' && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-md shadow-lg py-2 min-w-[250px] z-50">
                    {categoryVisibility['cubicle-workstations'] !== false && (
                      <Link href={categoryHref('cubicle-workstations')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['cubicle-workstations'] || 'Cubicle Workstations'}</Link>
                    )}
                    {categoryVisibility['panel-systems'] !== false && (
                      <Link href={categoryHref('panel-systems')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['panel-systems'] || 'Panel Systems'}</Link>
                    )}
                    {categoryVisibility['modular-cubicles'] !== false && (
                      <Link href={categoryHref('modular-cubicles')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['modular-cubicles'] || 'Modular Cubicles'}</Link>
                    )}
                    {categoryVisibility['privacy-screens'] !== false && (
                      <Link href={categoryHref('privacy-screens')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['privacy-screens'] || 'Privacy Screens'}</Link>
                    )}
                  </div>
                )}
              </div>
              )}

              {/* Seating Dropdown */}
              {categoryVisibility.showSeating !== false && (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'seating' ? null : 'seating')}
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6 flex items-center"
                >
                  {categoryNames?.groups?.['seating'] || 'Seating'}
                  <ChevronDown className={`ml-1 w-4 h-4 transition-transform ${activeDropdown === 'seating' ? 'rotate-180' : ''}`} />
                </button>
                {activeDropdown === 'seating' && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-md shadow-lg py-2 min-w-[250px] z-50">
                    <Link href="/products/office-chairs" className="block px-4 py-2 font-semibold text-white hover:bg-slate-600 hover:text-red-500">All office chairs</Link>
                    <Link href={categoryHref('task-chairs')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['task-chairs'] || 'Task Chairs'}</Link>
                    <Link href={categoryHref('executive-chairs')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['executive-chairs'] || 'Executive Chairs'}</Link>
                    <Link href={categoryHref('conference-chairs')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['conference-chairs'] || 'Conference Chairs'}</Link>
                    <Link href={categoryHref('drafting-stools')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['drafting-stools'] || 'Drafting Stools'}</Link>
                    <Link href={categoryHref('ergonomic-seating')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['ergonomic-seating'] || 'Ergonomic Seating'}</Link>
                  </div>
                )}
              </div>
              )}

              {/* Storage Dropdown */}
              {categoryVisibility.showStorage !== false && (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'storage' ? null : 'storage')}
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6 flex items-center"
                >
                  {categoryNames?.groups?.['storage'] || 'Storage'}
                  <ChevronDown className={`ml-1 w-4 h-4 transition-transform ${activeDropdown === 'storage' ? 'rotate-180' : ''}`} />
                </button>
                {activeDropdown === 'storage' && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-md shadow-lg py-2 min-w-[250px] z-50">
                    <Link href={categoryHref('filing-cabinets')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['filing-cabinets'] || 'Filing Cabinets'}</Link>
                    <Link href={categoryHref('shelving-units')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['shelving-units'] || 'Shelving Units'}</Link>
                    <Link href={categoryHref('bookcases')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['bookcases'] || 'Bookcases'}</Link>
                    <Link href={categoryHref('lockers')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['lockers'] || 'Lockers'}</Link>
                    <Link href={categoryHref('credenzas')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['credenzas'] || 'Credenzas'}</Link>
                  </div>
                )}
              </div>
              )}

              {/* Conference & Meeting Dropdown */}
              {categoryVisibility.showConferenceMeeting !== false && (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'conference' ? null : 'conference')}
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6 flex items-center"
                >
                  {categoryNames?.groups?.['conference-meeting'] || 'Conference & Meeting'}
                  <ChevronDown className={`ml-1 w-4 h-4 transition-transform ${activeDropdown === 'conference' ? 'rotate-180' : ''}`} />
                </button>
                {activeDropdown === 'conference' && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-md shadow-lg py-2 min-w-[250px] z-50">
                    <Link href={categoryHref('conference-tables')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['conference-tables'] || 'Conference Tables'}</Link>
                    <Link href={categoryHref('meeting-chairs')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['meeting-chairs'] || 'Meeting Room Chairs'}</Link>
                    <Link href={categoryHref('collaborative-tables')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['collaborative-tables'] || 'Collaborative Tables'}</Link>
                    <Link href={categoryHref('av-carts')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['av-carts'] || 'AV Carts'}</Link>
                  </div>
                )}
              </div>
              )}

              {/* Reception & Lounge Dropdown */}
              {categoryVisibility.showReceptionLounge !== false && (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'reception' ? null : 'reception')}
                  className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-6 flex items-center"
                >
                  {categoryNames?.groups?.['reception-lounge'] || 'Reception & Lounge'}
                  <ChevronDown className={`ml-1 w-4 h-4 transition-transform ${activeDropdown === 'reception' ? 'rotate-180' : ''}`} />
                </button>
                {activeDropdown === 'reception' && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-700 rounded-md shadow-lg py-2 min-w-[250px] z-50">
                    <Link href={categoryHref('reception-desks')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['reception-desks'] || 'Reception Desks'}</Link>
                    <Link href={categoryHref('sofas')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['sofas'] || 'Sofas'}</Link>
                    <Link href={categoryHref('lounge-chairs')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['lounge-chairs'] || 'Lounge Chairs'}</Link>
                    <Link href={categoryHref('coffee-tables')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['coffee-tables'] || 'Coffee Tables'}</Link>
                    <Link href={categoryHref('side-tables')} className="block px-4 py-2 text-white hover:bg-slate-600 hover:text-red-500">{categoryNames?.subcategories?.['side-tables'] || 'Side Tables'}</Link>
                  </div>
                )}
              </div>
              )}

            </div>

            {/* A plain link, so it is in the first HTML for visitors and search engines */}
            <div className="hidden lg:flex items-center">
              <Link href="/used-office-furniture" prefetch={false} className="text-white hover:text-red-500 font-medium whitespace-nowrap transition-colors px-4">
                Used
              </Link>
            </div>
          </div>
        </div>
      </nav>
      )}
    </header>

    {/* Mobile Menu Overlay */}
    {mobileMenuOpen && (
      <div className="md:hidden fixed inset-0 z-40 bg-white overflow-y-auto" style={{ paddingTop: '56px' }}>
        <div className="py-4">
          {/* Home Link - Only show when not on home page */}
          {!isHomePage && (
            <div className="border-b">
              <Link 
                href="/" 
                onClick={() => setMobileMenuOpen(false)}
                className="block px-6 py-4 text-lg font-medium hover:bg-gray-50"
              >
                Home
              </Link>
            </div>
          )}

          {/* Every category, as photo tiles */}
          <div className="border-b">
            <Link
              href="/products"
              prefetch={false}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-6 py-4 text-lg font-medium hover:bg-gray-50"
            >
              Products
            </Link>
          </div>
          
          <div className="border-b">
            <Link
              href="/used-office-furniture"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-6 py-4 text-lg font-medium hover:bg-gray-50"
            >
              Used office furniture
            </Link>
          </div>

          {/* Desks & Workstations */}
          {categoryVisibility.showDesksWorkstations !== false && (
          <div className="border-b">
            <button
              onClick={() => setExpandedCategory(expandedCategory === 'desks' ? null : 'desks')}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
            >
              <span className="text-lg font-medium">{categoryNames?.groups?.['desks-workstations'] || 'Desks & Workstations'}</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategory === 'desks' ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            {expandedCategory === 'desks' && (
              <div className="bg-gray-50">
                <Link href="/products/office-desks" onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 font-semibold hover:bg-gray-100">All office desks</Link>
                <Link href={categoryHref('executive-desks')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{dynamicPageName}</Link>
                <Link href={categoryHref('computer-desks')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['computer-desks'] || 'Computer Desks'}</Link>
                <Link href={categoryHref('standing-desks')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['standing-desks'] || 'Standing Desks'}</Link>
                <Link href={categoryHref('modular-benching')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['modular-benching'] || 'Modular Benching Systems'}</Link>
              </div>
            )}
          </div>
          )}

          {/* Cubicles */}
          {categoryVisibility.showCubicles !== false && (
          <div className="border-b">
            <button
              onClick={() => setExpandedCategory(expandedCategory === 'cubicles' ? null : 'cubicles')}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
            >
              <span className="text-lg font-medium">{categoryNames?.groups?.['cubicles'] || 'Cubicles'}</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategory === 'cubicles' ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            {expandedCategory === 'cubicles' && (
              <div className="bg-gray-50">
                <Link href={categoryHref('cubicle-workstations')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['cubicle-workstations'] || 'Cubicle Workstations'}</Link>
                <Link href={categoryHref('panel-systems')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['panel-systems'] || 'Panel Systems'}</Link>
                <Link href={categoryHref('modular-cubicles')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['modular-cubicles'] || 'Modular Cubicles'}</Link>
                <Link href={categoryHref('privacy-screens')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['privacy-screens'] || 'Privacy Screens'}</Link>
              </div>
            )}
          </div>
          )}

          {/* Seating */}
          {categoryVisibility.showSeating !== false && (
          <div className="border-b">
            <button
              onClick={() => setExpandedCategory(expandedCategory === 'seating' ? null : 'seating')}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
            >
              <span className="text-lg font-medium">{categoryNames?.groups?.['seating'] || 'Seating'}</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategory === 'seating' ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            {expandedCategory === 'seating' && (
              <div className="bg-gray-50">
                <Link href="/products/office-chairs" onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 font-semibold hover:bg-gray-100">All office chairs</Link>
                <Link href={categoryHref('task-chairs')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['task-chairs'] || 'Task Chairs'}</Link>
                <Link href={categoryHref('executive-chairs')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['executive-chairs'] || 'Executive Chairs'}</Link>
                <Link href={categoryHref('conference-chairs')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['conference-chairs'] || 'Conference Chairs'}</Link>
                <Link href={categoryHref('drafting-stools')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['drafting-stools'] || 'Drafting Stools'}</Link>
                <Link href={categoryHref('ergonomic-seating')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['ergonomic-seating'] || 'Ergonomic Seating'}</Link>
              </div>
            )}
          </div>
          )}

          {/* Storage */}
          {categoryVisibility.showStorage !== false && (
          <div className="border-b">
            <button
              onClick={() => setExpandedCategory(expandedCategory === 'storage' ? null : 'storage')}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
            >
              <span className="text-lg font-medium">{categoryNames?.groups?.['storage'] || 'Storage'}</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategory === 'storage' ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            {expandedCategory === 'storage' && (
              <div className="bg-gray-50">
                <Link href={categoryHref('filing-cabinets')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['filing-cabinets'] || 'Filing Cabinets'}</Link>
                <Link href={categoryHref('shelving-units')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['shelving-units'] || 'Shelving Units'}</Link>
                <Link href={categoryHref('bookcases')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['bookcases'] || 'Bookcases'}</Link>
                <Link href={categoryHref('lockers')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['lockers'] || 'Lockers'}</Link>
                <Link href={categoryHref('credenzas')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['credenzas'] || 'Credenzas'}</Link>
              </div>
            )}
          </div>
          )}

          {/* Conference & Meeting */}
          {categoryVisibility.showConferenceMeeting !== false && (
          <div className="border-b">
            <button
              onClick={() => setExpandedCategory(expandedCategory === 'conference' ? null : 'conference')}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
            >
              <span className="text-lg font-medium">{categoryNames?.groups?.['conference-meeting'] || 'Conference & Meeting'}</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategory === 'conference' ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            {expandedCategory === 'conference' && (
              <div className="bg-gray-50">
                <Link href={categoryHref('conference-tables')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['conference-tables'] || 'Conference Tables'}</Link>
                <Link href={categoryHref('meeting-chairs')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['meeting-chairs'] || 'Meeting Room Chairs'}</Link>
                <Link href={categoryHref('collaborative-tables')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['collaborative-tables'] || 'Collaborative Tables'}</Link>
                <Link href={categoryHref('av-carts')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['av-carts'] || 'AV Carts'}</Link>
              </div>
            )}
          </div>
          )}

          {/* Reception & Lounge */}
          {categoryVisibility.showReceptionLounge !== false && (
          <div className="border-b">
            <button
              onClick={() => setExpandedCategory(expandedCategory === 'reception' ? null : 'reception')}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50"
            >
              <span className="text-lg font-medium">{categoryNames?.groups?.['reception-lounge'] || 'Reception & Lounge'}</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedCategory === 'reception' ? 'rotate-0' : '-rotate-90'}`} />
            </button>
            {expandedCategory === 'reception' && (
              <div className="bg-gray-50">
                <Link href={categoryHref('reception-desks')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['reception-desks'] || 'Reception Desks'}</Link>
                <Link href={categoryHref('sofas')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['sofas'] || 'Sofas'}</Link>
                <Link href={categoryHref('lounge-chairs')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['lounge-chairs'] || 'Lounge Chairs'}</Link>
                <Link href={categoryHref('coffee-tables')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['coffee-tables'] || 'Coffee Tables'}</Link>
                <Link href={categoryHref('side-tables')} onClick={() => setMobileMenuOpen(false)} className="block px-12 py-3 hover:bg-gray-100">{categoryNames?.subcategories?.['side-tables'] || 'Side Tables'}</Link>
              </div>
            )}
          </div>
          )}

        </div>
      </div>
    )}
    
    <MapConfirmModal 
      isOpen={showMapConfirm}
      onClose={() => setShowMapConfirm(false)}
      onConfirm={() => {}}
    />
    </>
  )
}