<template>
	<v-dialog
		v-model="dialog"
		width="800px"
	>
		<v-card v-if="dialog" id="error-details">
			<v-toolbar color="primary">
				<v-toolbar-title>{{ msg( 'error-details' ) }}</v-toolbar-title>
			</v-toolbar>
			<div class="shade">
				{{ msg( 'error-type-' + errors[id].type ) }}
			</div>
			<v-card-text>
				{{ msg( 'error-transform-' + errors[id].transform ) }}
			</v-card-text>
		</v-card>
	</v-dialog>
</template>

<script>
export default {
	props: {
		errors: { type: [ Array, Object ], default: undefined }
	},
	data() {
		return {
			dialog: false,
			id: false
		};
	},
	methods: {
		// Called by the parent through $refs
		// eslint-disable-next-line vue/no-unused-properties
		review( id ) {
			this.id = id;
			this.dialog = true;
		}
	}
};
</script>

<style lang="scss" scoped>
.shade {
  background: #ffcdd2;
  padding: 16px;
}
</style>
