<template>
  <v-dialog
    v-model="dialog"
    width="850px"
  >
    <v-card v-if="dialog" id="change-details">
      <v-toolbar color="primary">
        <v-toolbar-title>{{ msg('report') }}</v-toolbar-title>
      </v-toolbar>
      <div class="shade">
        <Change :change="changes[id]"/>
      </div>
      <v-card-text>
        {{ msg('report-manual-template-intro') }}
        <pre class="pshade">* '''{{ msg('report-manual-template-taskname') }}''' {{ taskName }}
* '''{{ msg('report-manual-template-taskid') }}''' {{ taskId }}
* '''{{ msg('report-manual-template-changeid') }}''' {{ id }}
* '''{{ msg('report-manual-template-old') }}''' &lt;code&gt;&lt;nowiki&gt;{{ changes[id].old }}&lt;/nowiki&gt;&lt;/code&gt;
* '''{{ msg('report-manual-template-new') }}''' &lt;code&gt;&lt;nowiki&gt;{{ changes[id].new }}&lt;/nowiki&gt;&lt;/code&gt;</pre>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import Change from './Change';

export default {
  props: ['changes', 'taskName', 'taskId'],
  components: {
    Change,
  },
  data() {
    return {
      dialog: false,
      id: false,

      link: 'na',
      deadLink: 'error',
      originalUrl: '',

      wikicode: 'na',
      typeCorrect: null,
      correctTemplate: '',
    };
  },
  methods: {
    review(id) {
      this.id = id;
      this.dialog = true;
    },
  },
};
</script>

<style lang="scss">
.shade {
  background: #eee;
  padding: 16px;
}
.pshade {
  overflow-x: scroll;
  padding: 16px;
}
</style>
