#pragma once

// Adds every .ttf in the Qt resources (the bundled Geist faces and Noto Sans SC) to the application
// font database, and makes Noto Sans SC the fallback for Han characters.
// Call after the QGuiApplication exists.
void hyperbox_register_fonts();
