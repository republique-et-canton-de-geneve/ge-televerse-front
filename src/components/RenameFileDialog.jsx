import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { M3eDialog } from '@m3e/react/dialog';
import { M3eButton } from '@m3e/react/button';
import { M3eFormField } from '@m3e/react/form-field';
import Icon from './Icon';

const MAX_FILENAME_LENGTH = 100;
const FORBIDDEN_FILENAME_CHARS = /[./\\:*?"'<>|\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/;
const FORBIDDEN_FILENAME_CHARS_GLOBAL = /[./\\:*?"'<>|\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;
const LEADING_TRAILING_SPACES = /^\s+|\s+$/g;
const WINDOWS_RESERVED_NAME = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i;

export const getFileNameErrorKey = (raw) => {
    if (typeof raw !== 'string') return 'renameDialog.errorInvalidName';
    const normalized = raw.normalize('NFC');
    if (FORBIDDEN_FILENAME_CHARS.test(normalized)) {
        return 'renameDialog.errorInvalidChars';
    }
    const trimmed = normalized.replace(/\s+/g, ' ').trim();
    if (!trimmed) {
        return 'renameDialog.errorInvalidName';
    }
    const baseName = trimmed.replace(LEADING_TRAILING_SPACES, '');
    if (!baseName || WINDOWS_RESERVED_NAME.test(baseName)) {
        return 'renameDialog.errorInvalidName';
    }
    if (baseName.length > MAX_FILENAME_LENGTH) {
        return 'renameDialog.errorTooLong';
    }
    return null;
};

export const sanitizeFileName = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    const normalized = raw.normalize('NFC');
    let cleaned = normalized
        .replace(FORBIDDEN_FILENAME_CHARS_GLOBAL, '')
        .replace(/\s+/g, ' ')
        .trim();
    let baseName = cleaned.replace(LEADING_TRAILING_SPACES, '');
    if (baseName.length > MAX_FILENAME_LENGTH) {
        baseName = baseName.slice(0, MAX_FILENAME_LENGTH).replace(LEADING_TRAILING_SPACES, '');
    }
    if (!baseName || WINDOWS_RESERVED_NAME.test(baseName)) {
        return '';
    }
    return `${baseName}.pdf`;
};

export const deriveDefaultFileName = (pages) => {
    const completed = (pages || []).filter((p) => p.status === 'complete' && p.fileName);
    if (completed.length === 0) return 'document';

    let rawSource = null;
    if (completed.length === 1) {
        rawSource = completed[0].fileName.replace(/\s+\(p\.\d+\)$/i, '').trim();
    } else {
        const multiPagePattern = /^(.+)\s+\(p\.\d+\)$/i;
        const sources = completed.map((p) => {
            const match = p.fileName.match(multiPagePattern);
            return match ? match[1].trim() : null;
        });
        if (sources.every(Boolean) && new Set(sources).size === 1) {
            rawSource = sources[0];
        }
    }

    if (!rawSource) return 'document';
    const dot = rawSource.lastIndexOf('.');
    const withoutExt = dot > 0 ? rawSource.slice(0, dot) : rawSource;
    const sanitizedWithPdf = sanitizeFileName(withoutExt);
    if (!sanitizedWithPdf) return 'document';
    return sanitizedWithPdf.endsWith('.pdf') ? sanitizedWithPdf.slice(0, -4) : sanitizedWithPdf;
};

const RenameFileDialog = ({ open = true, defaultFileName = 'document', onSkip, onConfirm, onClose }) => {
    const { t } = useTranslation();
    const [fileName, setFileName] = useState(defaultFileName);

    const errorKey = getFileNameErrorKey(fileName);
    const sanitized = errorKey ? '' : sanitizeFileName(fileName);
    const defaultSanitized = sanitizeFileName(defaultFileName) || 'document.pdf';
    const isModified = !errorKey && sanitized.length > 0 && sanitized.toLowerCase() !== defaultSanitized.toLowerCase();

    const handleConfirm = () => {
        if (!isModified) return;
        onConfirm(sanitized);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && isModified) {
            e.preventDefault();
            handleConfirm();
        }
    };

    return (
        <M3eDialog
            open={open}
            onClosed={onClose}
            className="rename-file-dialog"
        >
            <span slot="header" className="rename-file-dialog__header">
                <Icon name="warning" />
                {t('renameDialog.title')}
            </span>
            <p className="rename-file-dialog__description">
                {t('renameDialog.description')}
            </p>
            <M3eFormField
                variant="outlined"
                hideSubscript="always"
                className={`rename-file-dialog__field${errorKey ? ' rename-file-dialog__field--error' : ''}`}
            >
                <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    aria-label={t('renameDialog.inputLabel')}
                    aria-invalid={Boolean(errorKey)}
                    aria-describedby={errorKey ? 'rename-file-error' : undefined}
                />
            </M3eFormField>
            {errorKey && (
                <p id="rename-file-error" className="rename-file-dialog__error" role="alert">
                    {t(errorKey)}
                </p>
            )}
            <div slot="actions" end="">
                <M3eButton variant="outlined" onClick={onSkip}>
                    {t('renameDialog.skip')}
                </M3eButton>
                <M3eButton
                    variant="filled"
                    disabled={!isModified}
                    onClick={handleConfirm}
                >
                    {t('renameDialog.confirm')}
                </M3eButton>
            </div>
        </M3eDialog>
    );
};

export default RenameFileDialog;
