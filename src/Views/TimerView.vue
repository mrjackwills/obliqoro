<template>
	<v-row class='ma-0 pa-0 fill-height align-center justify-center'>

		<v-col v-if='interval > 0' class='ma-0 pa-0' cols='auto'>
			<v-progress-circular
				class=''
				color='primary'
				:model-value='circ_value'
				:size='circle_size'
				width='30'
			>

				<v-container class='page-width pa-0 ma-0'>

					<v-row class='mt-12 align-center justify-center'>
						<v-col class='text-primary text-center ma-0 pa-0' :class='text_size' cols='11'>
							{{ strategy }}
						</v-col>

						<v-col class='text-center text-body-large mono-num text-primary' cols='11'>
							{{ sec_to_minutes(interval) }}
						</v-col>

					</v-row>

					<v-row class='mt-6 ma-0 pa-0 align-center justify-center'>
						<v-col class='ma-0 pa-0' cols='11'>

							<v-row class='ma-0 pa-0 align-center justify-space-evenly'>

								<v-col
									class='text-center text-title-small text-primary ma-0 pa-0'
									:class='pauseAfterBreak ? "text-primary" : "text-offwhite"'
									cols='auto'
								>
									<v-switch
										v-model='pauseAfterBreak'
										base-color='offwhite'
										color='primary'
										density='compact'
										flat
										hide-details
										label='pause after break'
									/>

								</v-col>

								<v-col
									class='text-center text-title-small text-primary ma-0 pa-0'
									:class='[{ "disabled-opacity": resume_disabled }, auto_resume ? "text-primary" : "text-offwhite"]'
									cols='auto'
								>
									<v-switch
										v-model='auto_resume'
										base-color='offwhite'
										color='primary'
										density='compact'
										:disabled='resume_disabled'
										flat
										hide-details
										label='auto resume'
									/>

								</v-col>
							</v-row>

						</v-col>
					</v-row>

				</v-container>

			</v-progress-circular>

		</v-col>

	</v-row>
</template>

<script setup lang="ts">
import { invoke } from '@tauri-apps/api/core'
import { snackError } from '@/services/snack'
import { FrontEndRoutes, InvokeMessage } from '@/types'
import { sec_to_minutes } from '@/vanillaTS/helpers'

const settingStore = settingModule()

const store = intervalModule()
const interval = computed(() => store.interval)

const circ_value = computed(() => store.original_interval > 0 ? store.interval * (100 / store.original_interval) : 0)

const strategy = computed(() => store.strategy)

const circle_size = computed(() => settingModule().fullscreen ? '1000' : '800')

const text_size = computed(() => settingModule().fullscreen ? 'text-display-medium' : 'text-headline-large')

const resume_disabled = computed(() => !(settingStore.auto_pause && pauseAfterBreak.value))

const router = useRouter()
const auto_resume = computed({
	get (): boolean {
		return settingStore.auto_resume
	},
	set (b: boolean) {
		settingStore.set_auto_resume(b)
	},
})

watch(auto_resume, async () => {
	await send_state()
})

const current_state = computed(() => settingStore.get_current_state)

// TODO: refactor this, as it's used in the SettingsView as well
const saveTimeout = ref(0)

async function send_state (): Promise<void> {
	if (saveTimeout.value) {
		clearTimeout(saveTimeout.value)
	}
	saveTimeout.value = window.setTimeout(async () => {
		try {
			await invoke(InvokeMessage.SetSettings, { value: current_state.value })
		} catch {
			snackError({ message: `Unable to save settings` })
		}
	}, 100)
}

const pauseAfterBreak = ref(false)

watch(pauseAfterBreak, async pause => {
	await invoke(InvokeMessage.PauseAfterBreak, { pause })
	settingModule().set_paused(pause)
})

watch(interval, async i => {
	if (i <= 0) await router.push(FrontEndRoutes.Settings)
})

</script>

<style>
.page-width {
	width: 60vw;
}
</style>
