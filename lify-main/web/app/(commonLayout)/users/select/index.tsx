import { Fragment, useState } from 'react'
import { Listbox, Transition } from '@headlessui/react'
import { RiArrowDownSLine, RiArrowLeftSLine, RiCheckFill } from '@remixicon/react'
export interface Option {
  id: string
  label: string
  value: any
  disabled?: boolean
}

interface SelectProps {
  options: Option[]
  selectedOption?: Option | null
  onChange?: (option: Option) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export default function Select({
  options,
  selectedOption,
  onChange,
  placeholder = '选择工作空间',
  className = '',
  disabled = false,
}: SelectProps) {
  const [selected, setSelected] = useState(selectedOption || null)

  const handleChange = (option: Option) => {
    setSelected(option)
    onChange?.(option)
  }

  return (
    <div className={`text-xs ${className}`}>
      <Listbox value={selected} onChange={handleChange} disabled={disabled}>
        {({ open }) => (
          <div className="relative h-full">
            <Listbox.Button className="relative h-full w-full cursor-pointer py-2 pl-3 pr-10 text-left hover:bg-components-input-bg-active sm:rounded-lg">
              <span className={`mr-2 block truncate ${!selected ? 'text-gray-500' : 'text-gray-800'}`}>
                {selected?.label || placeholder}
              </span>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                {open ? (
                  <RiArrowDownSLine className="h-4 w-4 text-gray-500" aria-hidden="true" />
                ) : (
                  <RiArrowLeftSLine className="h-4 w-4 text-gray-500" aria-hidden="true" />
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
              <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-components-panel-bg py-1 text-gray-500 shadow-lg ring-1">
                {options.map(option => (
                  <Listbox.Option
                    key={option.id}
                    className={({ active }) =>
                      `relative select-none py-2 pl-10 pr-4 cursor-pointer ${
                        active ? 'bg-components-input-bg-normal' : 'bg-components-panel-bg'
                      } ${option.disabled ? 'opacity-50 cursor-not-allowed' : ''}`
                    }
                    value={option}
                    disabled={option.disabled}
                  >
                    {({ selected }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? 'text-xs' : 'text-xs'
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
