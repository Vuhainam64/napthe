import { useNavigate } from 'react-router-dom'
import { Home, AlertTriangle } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8 animate-fade-in">
      <AlertTriangle size={40} className="text-accent-yellow" />
      <h1 className="text-xl font-bold text-white">Trang không tồn tại</h1>
      <p className="text-sm text-slate-500">Đường dẫn bạn truy cập không hợp lệ.</p>
      <button
        className="btn-primary mt-2"
        onClick={() => navigate('/', { replace: true })}
      >
        <Home size={15} />
        Về trang chủ
      </button>
    </div>
  )
}
