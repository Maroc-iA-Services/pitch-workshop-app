const SECTION_STYLES = {
  1: { bg: 'bg-red-50', border: 'border-red-200', title: 'text-red-700', icon: '!' },
  2: { bg: 'bg-blue-50', border: 'border-blue-200', title: 'text-blue-700', icon: '?' },
  3: { bg: 'bg-green-50', border: 'border-green-200', title: 'text-green-700', icon: '*' },
  4: { bg: 'bg-orange-50', border: 'border-orange-200', title: 'text-orange-700', icon: '$' },
  5: { bg: 'bg-purple-50', border: 'border-purple-200', title: 'text-purple-700', icon: '+' },
  6: { bg: 'bg-yellow-50', border: 'border-yellow-200', title: 'text-yellow-700', icon: '#' },
  7: { bg: 'bg-gray-50', border: 'border-gray-300', title: 'text-gray-700', icon: '%' },
  8: { bg: 'bg-amber-50', border: 'border-amber-300', title: 'text-amber-700', icon: '>' },
}

export default function SectionCard({ sectionNum, title, children, onEdit }) {
  const style = SECTION_STYLES[sectionNum] || SECTION_STYLES[1]

  return (
    <div className={`${style.bg} ${style.border} border rounded-xl p-4 sm:p-5 mb-4`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className={`${style.title} font-bold text-sm sm:text-base`}>
          {sectionNum}. {title}
        </h3>
        {onEdit && (
          <button
            onClick={onEdit}
            className={`${style.title} text-xs sm:text-sm font-medium hover:underline flex items-center gap-1`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Modifier
          </button>
        )}
      </div>
      {children}
    </div>
  )
}
