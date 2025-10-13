<?php

namespace Monaco\ExternalModule;

use ExternalModules\AbstractExternalModule;

class ExternalModule extends AbstractExternalModule {

	function redcap_every_page_top($project_id) {
		// TODO: consider limiting to pages and/or users
		// Do survey respondents ever even see a rich text editor?
		// $acceptable_pages = ["ProjectDashController:index", "Design/online_designer.php"];
		// if(!in_array(PAGE, $acceptable_pages)) {
		// 	return;
		// }

		include("monaco_modal.html");
		$this->initializeJavascriptModuleObject();

		// getSafePath results in an https route rather than an internal path?
		// unlikely to be an issue for someone who actually understands node dependency management
		$this->setJsSettings(
			// ["monaco_path" => $this->getSafePath("node_modules/monaco-editor/min/vs")]
			["monaco_path" => "../modules/" . $this->getModuleDirectoryName() . "/node_modules/monaco-editor/min/vs"]
		);

		// HACK: allow call to require without understanding webpack
		$this->includeJs("node_modules/monaco-editor/min/vs/loader.js");
		$this->includeJs("js/monaco_inject.js");
	}


    protected function includeCss(string $path) {
        echo '<link rel="stylesheet" href="' . $this->getUrl($path) . '">';
    }


    protected function includeJs(string $path) {
        echo '<script src="' . $this->getUrl($path) . '"></script>';
    }


    protected function setJsSettings(array $settings) {
        foreach ($settings as $k => $v) {
            $this->framework->tt_addToJavascriptModuleObject($k, $v);
        }
    }
}
