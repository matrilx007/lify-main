import { Fragment, useState } from 'react'
import { Listbox, Transition } from '@headlessui/react'
import { RiArrowDropLeftFill, RiArrowDropUpFill, RiCheckFill } from '@remixicon/react'

export interface PageSizeOption {
  id: string
  label: string
  value: number
  disabled?: boolean
}

interface PageSizeSelectorProps {
  options: PageSizeOption[]
  selectedValue?: number | null
  onChange?: (value: number) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export default function PageSizeSelector({
  options,
  selectedValue,
  onChange,
  placeholder = '选择每页数量',
  className = '',
  disabled = false,
}: PageSizeSelectorProps) {
  // 找到与selectedValue匹配的选项
  const defaultSelected = options.find(opt => opt.value === selectedValue) || null
  const [selected, setSelected] = useState<PageSizeOption | null>(defaultSelected)

  const handleChange = (option: PageSizeOption) => {
    setSelected(option)
    onChange?.(option.value)
  }

  return (
    <div className={`bg-white text-xs sm:rounded-lg ${className}`}>
      <Listbox value={selected} onChange={handleChange} disabled={disabled}>
        {({ open }) => (
          <div className="relative h-full">
            <Listbox.Button className="relative h-full w-full cursor-pointer py-2 pl-3 pr-10 text-left hover:bg-components-input-bg-active sm:rounded-lg">
              <span className={`block truncate ${!selected ? 'text-gray-500' : 'text-gray-600'}`}>
                {selected?.label || placeholder}
              </span>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-0">
                {open ? (
                  <RiArrowDropUpFill className="h-8 w-8 text-gray-500" aria-hidden="true" />
                ) : (
                  <RiArrowDropLeftFill className="h-8 w-8 text-gray-500" aria-hidden="true" />
                )}
              </span>
            </Listbox.Button>
            <Transition
              as={Fragment}
              show={open}
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Listbox.Options className="bottom-full mb-1 absolute z-10 mt-1 max-h-60 w-full min-w-[120px] overflow-auto rounded-md bg-white py-1 text-gray-500 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                {options.map(option => (
                  <Listbox.Option
                    key={option.id}
                    className={({ active }) =>
                      `relative select-none py-2 pl-10 pr-4 cursor-pointer ${
                        active ? 'bg-gray-50' : 'bg-white'
                      } ${option.disabled ? 'opacity-50 cursor-not-allowed' : ''}`
                    }
                    value={option}
                    disabled={option.disabled}
                  >
                    {({ selected }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? 'font-medium text-blue-600' : 'font-normal'
                          }`}
                        >
                          {option.label}
                        </span>
                        {selected ? (
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-blue-600">
                            <RiCheckFill className="h-5 w-5" aria-hidden="true" />
                          </span>
                        ) : null}
                      </>
                    )}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </Transition>
          </div>
        )}
      </Listbox>
    </div>
  )
}
