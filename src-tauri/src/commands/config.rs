use super::errors::Error;
use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;
use tauri::{AppHandle, Manager};

const CONFIG_FILE: &str = "dashboard.yaml";
const LOGO_FILE: &str = "logo.png";
const MAX_LOGO_BYTES: usize = 200_000;

#[derive(Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LogoPayload {
    bytes_base64: String,
    content_type: String,
}

#[tauri::command]
pub fn config_read(app: AppHandle) -> Result<Option<String>, Error> {
    let path = config_path(&app)?;
    read_optional_string(&path)
}

#[tauri::command]
pub fn config_write(app: AppHandle, contents: String) -> Result<(), Error> {
    let dir = config_dir(&app)?;
    fs::write(dir.join(CONFIG_FILE), contents)?;
    Ok(())
}

#[tauri::command]
pub fn config_revision(app: AppHandle) -> Result<String, Error> {
    let dir = config_dir(&app)?;
    Ok(revision_for(&dir)?)
}

#[tauri::command]
pub fn config_logo_read(app: AppHandle) -> Result<Option<LogoPayload>, Error> {
    let path = config_dir(&app)?.join(LOGO_FILE);
    match fs::read(&path) {
        Ok(bytes) => Ok(Some(LogoPayload {
            bytes_base64: encode_base64(&bytes),
            content_type: "image/png".into(),
        })),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error.into()),
    }
}

#[tauri::command]
pub fn config_logo_write(app: AppHandle, logo: Option<LogoPayload>) -> Result<(), Error> {
    let path = config_dir(&app)?.join(LOGO_FILE);
    match logo {
        None => {
            if path.exists() {
                fs::remove_file(path)?;
            }
            Ok(())
        }
        Some(payload) => {
            let bytes = decode_base64(&payload.bytes_base64)?;
            if bytes.len() > MAX_LOGO_BYTES {
                return Err(std::io::Error::new(
                    std::io::ErrorKind::InvalidInput,
                    "Logo must be 200 KB or smaller.",
                )
                .into());
            }
            fs::write(path, bytes)?;
            Ok(())
        }
    }
}

fn config_dir(app: &AppHandle) -> Result<PathBuf, Error> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|error| std::io::Error::new(std::io::ErrorKind::Other, error.to_string()))?;
    fs::create_dir_all(&dir)?;
    Ok(dir)
}

fn config_path(app: &AppHandle) -> Result<PathBuf, Error> {
    Ok(config_dir(app)?.join(CONFIG_FILE))
}

fn read_optional_string(path: &Path) -> Result<Option<String>, Error> {
    match fs::read(path) {
        Ok(bytes) => Ok(Some(String::from_utf8(bytes)?)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error.into()),
    }
}

pub fn revision_for(dir: &Path) -> Result<String, Error> {
    Ok(format!(
        "{}:{}",
        stamp(&dir.join(CONFIG_FILE))?,
        stamp(&dir.join(LOGO_FILE))?
    ))
}

fn stamp(path: &Path) -> Result<String, Error> {
    match fs::metadata(path) {
        Ok(meta) => {
            let modified = meta
                .modified()?
                .duration_since(UNIX_EPOCH)
                .map(|duration| duration.as_millis())
                .unwrap_or(0);
            Ok(format!("{modified}:{}", meta.len()))
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok("missing".into()),
        Err(error) => Err(error.into()),
    }
}

fn encode_base64(bytes: &[u8]) -> String {
    const TABLE: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::new();
    let mut index = 0;
    while index < bytes.len() {
        let b0 = bytes[index];
        let b1 = if index + 1 < bytes.len() { bytes[index + 1] } else { 0 };
        let b2 = if index + 2 < bytes.len() { bytes[index + 2] } else { 0 };
        out.push(TABLE[(b0 >> 2) as usize] as char);
        out.push(TABLE[(((b0 & 0b0000_0011) << 4) | (b1 >> 4)) as usize] as char);
        if index + 1 < bytes.len() {
            out.push(TABLE[(((b1 & 0b0000_1111) << 2) | (b2 >> 6)) as usize] as char);
        } else {
            out.push('=');
        }
        if index + 2 < bytes.len() {
            out.push(TABLE[(b2 & 0b0011_1111) as usize] as char);
        } else {
            out.push('=');
        }
        index += 3;
    }
    out
}

fn decode_base64(value: &str) -> Result<Vec<u8>, Error> {
    let clean: Vec<u8> = value.bytes().filter(|byte| !byte.is_ascii_whitespace()).collect();
    if clean.len() % 4 != 0 {
        return Err(std::io::Error::new(std::io::ErrorKind::InvalidInput, "Invalid logo data.").into());
    }
    let mut out = Vec::new();
    for chunk in clean.chunks(4) {
        let n0 = decode_digit(chunk[0])?;
        let n1 = decode_digit(chunk[1])?;
        let n2 = if chunk[2] == b'=' { 0 } else { decode_digit(chunk[2])? };
        let n3 = if chunk[3] == b'=' { 0 } else { decode_digit(chunk[3])? };
        out.push((n0 << 2) | (n1 >> 4));
        if chunk[2] != b'=' {
            out.push(((n1 & 0b0000_1111) << 4) | (n2 >> 2));
        }
        if chunk[3] != b'=' {
            out.push(((n2 & 0b0000_0011) << 6) | n3);
        }
    }
    Ok(out)
}

fn decode_digit(byte: u8) -> Result<u8, Error> {
    match byte {
        b'A'..=b'Z' => Ok(byte - b'A'),
        b'a'..=b'z' => Ok(byte - b'a' + 26),
        b'0'..=b'9' => Ok(byte - b'0' + 52),
        b'+' => Ok(62),
        b'/' => Ok(63),
        _ => Err(std::io::Error::new(std::io::ErrorKind::InvalidInput, "Invalid logo data.").into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn write_then_read_roundtrip() {
        let dir = tempdir().unwrap();
        let path = dir.path().join(CONFIG_FILE);
        fs::write(&path, "version: 1\n").unwrap();
        let text = read_optional_string(&path).unwrap();
        assert_eq!(text.as_deref(), Some("version: 1\n"));
    }

    #[test]
    fn revision_changes_after_external_edit() {
        let dir = tempdir().unwrap();
        let path = dir.path().join(CONFIG_FILE);
        fs::write(&path, "version: 1\n").unwrap();
        let before = revision_for(dir.path()).unwrap();
        std::thread::sleep(std::time::Duration::from_millis(20));
        fs::write(&path, "version: 1\nrotation:\n  enabled: true\n").unwrap();
        let after = revision_for(dir.path()).unwrap();
        assert_ne!(before, after);
    }
}
