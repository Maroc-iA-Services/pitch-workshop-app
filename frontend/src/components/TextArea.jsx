import { useState } from 'react'

export default function TextArea({ label, name, value, onChange, placeholder, maxLength = 1000 }) {
  const charCount = (value || '').length

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
      <textarea
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={3}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-800
          bg-white/80 focus:ring-2 focus:ring-primary-light/30 focus:border-primary-light
          transition-all duration-200 resize-y placeholder:text-gray-400"
      />
      <div className="flex justify-end mt-1">
        <span className={`text-xs ${charCount > maxLength * 0.9 ? 'text-red-500' : 'text-gray-400'}`}>
          {charCount}/{maxLength}
        </span>
      </div>
    </div>
  )
}
