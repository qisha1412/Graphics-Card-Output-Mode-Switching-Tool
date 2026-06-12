UUID     = gpu-switcher@qisha1412.github.io
SRC      = src
BUILD    = build
ZIP      = $(UUID).shell-extension.zip

SCHEMAS  = $(SRC)/schemas
GLIB_COMPILE = glib-compile-schemas

.PHONY: all build install uninstall clean zip

all: zip

build:
	@rm -rf $(BUILD)
	@mkdir -p $(BUILD)
	@cp $(SRC)/metadata.json $(BUILD)/
	@cp $(SRC)/extension.js  $(BUILD)/
	@cp $(SRC)/prefs.js      $(BUILD)/
	@cp $(SRC)/stylesheet.css $(BUILD)/
	@cp -r $(SRC)/lib        $(BUILD)/
	@cp -r $(SRC)/ui         $(BUILD)/
	@mkdir -p $(BUILD)/schemas
	@cp $(SCHEMAS)/*.xml $(BUILD)/schemas/
	@$(GLIB_COMPILE) $(BUILD)/schemas/
	@cp -r $(SRC)/icons      $(BUILD)/ 2>/dev/null || true
	@echo "Build complete → $(BUILD)/"

zip: build
	@cd $(BUILD) && zip -r ../$(ZIP) .
	@echo "Packaged → $(ZIP)"

install: zip
	@mkdir -p ~/.local/share/gnome-shell/extensions/$(UUID)
	@cp -r $(BUILD)/* ~/.local/share/gnome-shell/extensions/$(UUID)/
	@echo "Installed to ~/.local/share/gnome-shell/extensions/$(UUID)/"
	@echo "Restart GNOME Shell (Alt+F2 → r) or log out and back in."

uninstall:
	@rm -rf ~/.local/share/gnome-shell/extensions/$(UUID)
	@echo "Uninstalled."

clean:
	@rm -rf $(BUILD) $(ZIP)
	@echo "Cleaned."
