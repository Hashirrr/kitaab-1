'use client';

import clsx from 'clsx';
import { useState } from 'react';
import styles from './AccountCreated.module.css';
import { formatRecoveryFileName } from './utils';
import Tooltip from '@/components/primitive/tooltip/Tooltip';
import { FaCheck, FaCopy, FaDownload, FaShieldHalved } from 'react-icons/fa6';

export interface AccountCreatedProps {
  recoveryKey: string;
  fullName?: string;
  onProceed: () => void;
}

export default function AccountCreated({ recoveryKey, fullName, onProceed }: AccountCreatedProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [hasDownloaded, setHasDownloaded] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(recoveryKey);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = recoveryKey;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    try {
      const fileName = formatRecoveryFileName(fullName);
      const blob = new Blob([recoveryKey], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setHasDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.icon__wrapper}>
          <FaShieldHalved size={14} />
        </div>
        <h3 className={styles.title}>Account Created</h3>
      </div>

      <div className={styles.content__body}>
        <div className={styles.warning__box}>
          <p className={styles.warning__text}>
            Save this key—<span className={styles.warning__highlight}>it will not be shown again</span>. Only this key can recover your data if you lose your password.
          </p>
        </div>

        <div className={styles.key__card}>
          <div className={styles.key__header}>
            <span className={styles.key__label}>Recovery Key</span>
            <div className={styles.actions__group}>
              <button
                type="button"
                onClick={handleCopy}
                className={clsx(styles.action__btn, { [styles.active]: copied })}
                title="Copy recovery key"
              >
                {copied ? (
                  <>
                    <FaCheck size={11} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <FaCopy size={11} />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className={clsx(styles.action__btn, { [styles.active]: downloaded })}
                title="Download recovery key file"
              >
                {downloaded ? (
                  <>
                    <FaCheck size={11} />
                    <span>Downloaded</span>
                  </>
                ) : (
                  <>
                    <FaDownload size={11} />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <div className={styles.key__value}>{recoveryKey}</div>
        </div>
      </div>

      <div className={styles.next__btn__wrapper}>
        <Tooltip
          content="Download recovery key file to continue"
          placement="top"
          disabled={hasDownloaded}
        >
          <span style={{ width: '100%', display: 'inline-flex' }}>
            <button
              type="button"
              onClick={onProceed}
              className={styles.next__btn}
              disabled={!hasDownloaded}
            >
              Next
            </button>
          </span>
        </Tooltip>
      </div>
    </div>
  );
}
