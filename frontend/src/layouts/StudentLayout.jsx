
import { Outlet } from 'react-router-dom'
import Navbar from '../components/common/Navbar'

export default function StudentLayout() {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />

      <main className="relative mx-auto min-h-[calc(100vh-68px)] w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:ml-[270px] lg:min-h-screen lg:w-[calc(100%-270px)] lg:px-7 lg:py-7 xl:px-9">
        <Outlet />
      </main>
    </div>
  )
}
