<template>
  <v-col id="main-content" lg="8" offset-lg="2" xl="6" offset-xl="3">
    <v-container fluid class="mcontainer">
      <v-row>
        <v-col cols="12">
          <h1 id="page-title">{{ msg('appname') }}</h1>
          <h2 class="tagline">{{ msg('tagline') }}</h2>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12">
          <v-card>
            <v-card-text>
              <div class="wikipage-form">
                <v-text-field
                  id="page-input"
                  v-model="page"
                  class="page"
                  variant="underlined"
                  placeholder=""
                  @keyup.enter="fixWikipage"
                  :label="msg('fixwikipage-page')"
                ></v-text-field>
                <v-text-field
                  id="code-input"
                  v-model="code"
                  class="code"
                  variant="underlined"
                  :label="msg('fixwikipage-code')"
                ></v-text-field>
                <v-text-field
                  id="fam-input"
                  v-model="fam"
                  class="fam"
                  variant="underlined"
                  :label="msg('fixwikipage-fam')"
                ></v-text-field>

                <v-btn id="submit-btn" size="large" variant="outlined" color="primary" icon @click="fixWikipage">
                  <v-icon>arrow_forward</v-icon>
                </v-btn>
              </div>
              <v-slide-y-transition>
                <div v-show="useCustomWikicode">
                  <v-textarea
                    id="wikicode-textarea"
                    v-model="wikicode"
                    variant="underlined"
                    :label="msg('fixwikicode-wikicode')"
                    @focus="onWikicodeFocus"
                  ></v-textarea>
                </div>
              </v-slide-y-transition>
            </v-card-text>
          </v-card>
          <v-btn id="toggle-wikicode" variant="text" @click="useCustomWikicode = !useCustomWikicode">
            <v-icon start>{{ useCustomWikicode ? 'remove' : 'add' }}</v-icon>
            {{ msg('wikicode-toggle') }}
          </v-btn>
          <v-btn id="preferences-btn" variant="text" @click="$refs.preferences.show()">
            <v-icon start>settings</v-icon>
            {{ msg('preferences-button') }}
          </v-btn>
        </v-col>
      </v-row>
    </v-container>

    <v-snackbar
      ref="taskerror"
      v-model="showError"
    >
      <span>{{ error }}</span>
    </v-snackbar>
    <PreferencesEditor ref="preferences"/>
  </v-col>
</template>

<script>
import Utils from '../Utils';
import PreferencesEditor from '../components/PreferencesEditor';

export default {
  components: {
    PreferencesEditor,
  },
  data () {
    return {
      fam: 'wikipedia',
      code: 'en',
      page: '',
      useCustomWikicode: false,
      wikicode: '<ref>http://example.com</ref>',
      error: '',
      showError: false,
    }
  },
  created () {
    this.api = this.$config.api;
  },
  methods: {
    fixWikipage() {
      this.submitTask('fixWikipage', {
        page: this.page,
        fam: this.fam,
        code: this.code,
        wikicode: this.useCustomWikicode ? this.wikicode : false,
      });
    },
    onWikicodeFocus() {
      if (!this.page.length) {
        this.page = this.msg('sandbox-page');
      }
    },
    async submitTask(action, payload) {
      try {
        const response = await Utils.submitTask(action, payload);
        this.$router.push('/result/' + action + '/' + response.data.taskId);
      } catch (e) {
        this.error = e.response.data.message;
        this.showError = true;
      }
    },
  }
}
</script>

<style lang="scss" scoped>
.mcontainer {
  margin-top: -20%;
}
// Don't pull the content up under the fixed-height header when the window is small
@media (max-width: 959px), (max-height: 800px) {
  .mcontainer {
    margin-top: 0;
  }
}
.tagline {
  font-weight: normal;
}
.wikipage-form {
  display: flex;

  .page {
    flex: 6;
  }
  .code {
    flex: 1;
  }
  .fam {
    flex: 2;
  }
}
</style>
