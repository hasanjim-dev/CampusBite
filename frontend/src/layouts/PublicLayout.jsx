
import { Outlet } from 'react-router-dom'
import Navbar from '../components/common/Navbar'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />

      <main className="relative mx-auto min-h-screen w-full px-4 py-6 sm:px-6 lg:ml-[270px] lg:w-[calc(100%-270px)] lg:px-7 lg:py-7 xl:px-9">
        <Outlet />
      </main>
    </div>
  )
}
