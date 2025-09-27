import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Header() {
  const { currentUser, logout, deleteUserAccount, sendVerificationEmail, shouldWarnAboutDeletion, getDaysUntilDeletion } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    const result = await deleteUserAccount();
    
    if (result.success) {
      setShowDeleteConfirm(false);
      alert('Account deleted successfully!');
    } else {
      alert('Error deleting account: ' + result.message);
    }
    setDeleteLoading(false);
  };

  const handleSendVerification = async () => {
    const result = await sendVerificationEmail();
    
    if (result.success) {
      setVerificationSent(true);
      setTimeout(() => setVerificationSent(false), 5000);
    } else {
      alert('Error sending verification: ' + result.message);
    }
  };

  const daysUntilDeletion = getDaysUntilDeletion();
  const showDeletionWarning = shouldWarnAboutDeletion();

  return (
    <header className="header">
      <div className="header-content">
        <h1>📝 Todo App</h1>
        <div className="user-info">
          {currentUser ? (
            <>
              <div className="user-details">
                <span className="user-email">{currentUser.email}</span>
                <span className={`verification-status ${currentUser.emailVerified ? 'verified' : 'unverified'}`}>
                  {currentUser.emailVerified ? '✓ Verified' : '✗ Unverified'}
                </span>
              </div>
              
              <div className="header-buttons">
                {!currentUser.emailVerified && (
                  <button 
                    onClick={handleSendVerification}
                    className="verify-btn"
                    disabled={verificationSent}
                  >
                    {verificationSent ? 'Email Sent!' : 'Verify Email'}
                  </button>
                )}
                <button onClick={logout} className="logout-btn">Logout</button>
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="delete-account-btn"
                >
                  Delete Account
                </button>
              </div>
            </>
          ) : (
            <span className="guest-badge">👤 Guest Mode</span>
          )}
        </div>
      </div>
      
      {/* Deletion Warning */}
      {showDeletionWarning && (
        <div className="deletion-warning">
          <span className="warning-icon">⚠️</span>
          <span className="warning-text">
            Your account will be deleted in {daysUntilDeletion} day(s) because your email is not verified. 
            Please verify your email to keep your account.
          </span>
        </div>
      )}
      
      {/* Email Verification Reminder */}
      {currentUser && !currentUser.emailVerified && !showDeletionWarning && (
        <div className="verification-reminder">
          <span className="reminder-icon">📧</span>
          <span className="reminder-text">
            Please verify your email address to secure your account. 
            Unverified accounts are automatically deleted after 7 days.
          </span>
        </div>
      )}
      
      {/* Status Bar */}
      <div className="header-status">
        {currentUser ? (
          currentUser.emailVerified ? (
            <span className="status-saved">✅ Your account is verified and todos are saved to cloud</span>
          ) : (
            <span className="status-unverified">⚠️ Verify your email to prevent account deletion</span>
          )
        ) : (
          <span className="status-local">💾 Local storage only - Register to save permanently</span>
        )}
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="delete-confirm-modal">
            <h3>Delete Account</h3>
            <p>Are you sure you want to delete your account? This action cannot be undone.</p>
            <p className="warning-text">All your todos and data will be permanently deleted.</p>
            
            <div className="modal-buttons">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="cancel-btn"
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteAccount}
                className="confirm-delete-btn"
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Yes, Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;