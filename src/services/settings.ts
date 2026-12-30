import { invoke } from '@tauri-apps/api/core'
import { snackError } from '@/services/snack'
import { type FrontEndState, InvokeMessage } from '@/types'

let save_timeout = 0

export function send_state (state: FrontEndState): void {
	clearTimeout(save_timeout)
	save_timeout = window.setTimeout(async () => {
		try {
			await invoke(InvokeMessage.SetSettings, { value: state })
		} catch {
			snackError({ message: 'Unable to save settings' })
		}
	}, 100)
}

export function clear_save_state (): void {
	clearTimeout(save_timeout)
	save_timeout = 0
}
