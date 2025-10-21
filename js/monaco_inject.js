import * as monaco from 'monaco-editor';



function waitForTinyMCE(callback) {
    const observer = new MutationObserver(function(mutations, observer) {
        const target = window.tinyMCE;
        if (target) {
            observer.disconnect();
            callback(target);
        }
    })
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

waitForTinyMCE(function(tinyMCE) {
    console.log("TinyMCE loaded");
    loadMonaco();
});


function loadMonaco() {
	const module = ExternalModules.Monaco.ExternalModule;
	let this_editor = null;

	// initial state mimics one already removed
	let cur_el = {destroyed: true};

	if (1) {
    console.dir(window.tinyMCE);
	let targetObject = window.tinyMCE;
	let handler = {
		set(obj, property, value) {
			obj[property] = value;
			if (
				property == 'activeEditor' &&
					value.iframeElement !== null &&
					cur_el?.destroyed === true
			) {
				cur_el = obj.activeEditor;

				if (e = document.getElementById('monaco_dialog_button')) {
					console.log("cleanup")
					e.remove();
				}
				// TODO: tinyMCE no longer supports adding a toolbar button AFTER init is already called.
				// caching settings and re-initializing may work, but is incompatible with this proxy watching method
				// it causes an infinite loop lol
				// also it's very hacky
				injectMonacoButton();
			}
			return true;
		}
	};
	let tinymce = new Proxy(targetObject, handler);

	} else {


		hackTinyMCE();
	}

	console.log(module.tt('monaco_path'));

	let dialog_box = $("#monaco_div");
	let monaco_dialog = dialog_box.dialog({
		title: "Monaco Editor",
		autoOpen: false,
		draggable: true,
		resizable: true,
		modal: true,
		maximized: true,
		width: 500,
		height: 500,
		beforeClose: () => {
			return confirmUnsavedChanges();
		}
	});

	monaco_dialog.dialog({
		buttons: {
			Save: () => {
				overwriteContent();
				monaco_dialog.dialog('close');
			},
			Close: () => monaco_dialog.dialog('close')
		}
	})

	function getOriginalSource() {
		// NOTE: content is in an iframe
		let original_text = $(tinyMCE.activeEditor.iframeElement).contents().find("#tinymce").html()
		return(original_text);
	}


	function launchNewMonaco() {
		let original_content = $(tinyMCE.activeEditor.iframeElement).contents().find("#tinymce").html()

		if (this_editor != null) {
			this_editor.setValue(original_content);
			return;
		}

		target_element = $("#monaco_div")[0];

		
		var editor = monaco.editor.create(target_element, {
				value: original_content,
				language: "html",
				automaticLayout: true,
				// TODO: expose these opinionated choices as toggles to pass to this_editor.updateOptions
				wordWrap: "on",
				minimap: {enabled: false}
			});
			this_editor = editor;
	}

	function overwriteContent() {
		const input_text = this_editor.getValue();
		$(tinyMCE.activeEditor.iframeElement).contents().find("#tinymce").html(input_text);
	}



	function injectMonacoButton() {
		// HACK: inject button alongside tinyMCE toolbar, results in vsc button not changing onHover like its siblings
		/* NOTE: tinyMCE does not appear to allow adding elements to an existing editor
		 * One must remove and re-initialize the editor, appending the settings
		 * fetching the settings used to initialize requires overriding the console.log to store the output of tinymce.activeEditor.options.debug() in a message (because that's the only way tinyMCE exposes said parameters),
		 * iterating over the keys and calling activeEditor.options.get(key) to resolve objects, and hacking in new settings.
		 * Furthermore, re-initialization would cause an infinite loop in the Proxy/handler setup implemented
		 * Previously, a MutationObserver for IFRAME elements was used, but replaced due to the iframe needing to be focused for the click to register, requiring 2 clicks to launch the editor
		 * TL;DR users should live with this button not highlighting onhover, abandon all hope ye who try to accomodate.
		 */
		const trigger_button_html = "<button type='button' id='monaco_dialog_button'>vsc</button>";
		$("button[data-mce-name='code']").after(trigger_button_html);

		$("#monaco_dialog_button").on('click', () => {
			monaco_dialog.dialog("open");
			launchNewMonaco();
		});
	}

	function confirmUnsavedChanges() {
		let A =  monaco.editor.getModels()[0].getValue();
		let B = $(tinyMCE.activeEditor.iframeElement).contents().find("#tinymce").html()
		if (A != B) {
			return window.confirm('You have unsaved changes.\nSelect "Ok" to discard, or click "Cancel" and then click "Save".');
		}
		return true;
	}
};
