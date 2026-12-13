import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom не реализує модальний <dialog>: досить атрибута `open`, як після справжніх showModal() і close().
// Підкладку, фокус і Escape перевіряємо в браузері; у тестах Escape — це подія `cancel`.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open')
}

afterEach(() => {
  cleanup()
})
