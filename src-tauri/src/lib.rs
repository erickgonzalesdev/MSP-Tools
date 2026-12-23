mod commands;
mod media;
use commands::config::{
    config_logo_read, config_logo_write, config_read, config_revision, config_write,
};
use commands::default::{read, write};
use media::{media_control, media_volume, now_playing};

#[allow(clippy::missing_panics_doc)]
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            read,
            write,
            now_playing,
            media_control,
            media_volume,
            config_read,
            config_write,
            config_revision,
            config_logo_read,
            config_logo_write
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
