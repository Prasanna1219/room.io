/**
 * admin.controller.js — Super Admin controller
 * 
 * Handles reading and updating the global style config.
 * Only accessible by Super Admin.
 */

const fs = require('fs');
const path = require('path');

// Default style config matching the frontend config.js structure
const DEFAULT_STYLES = {
  primaryColor: '#6C5CE7',
  secondaryColor: '#A29BFE',
  accentColor: '#FD79A8',
  bgColor: '#0F0F1A',
  surfaceColor: '#1A1A2E',
  cardBg: '#16213E',
  textColor: '#FFFFFF',
  textSecondary: '#B0B0C0',
  successColor: '#00B894',
  dangerColor: '#FF6B6B',
  warningColor: '#FDCB6E',
  fontFamily: 'Inter',
  borderRadius: 12,
  buttonStyle: 'rounded',
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
};

// Path to the styles JSON file (persisted on server)
const STYLES_FILE_PATH = path.join(__dirname, '..', '..', 'data', 'styles.json');

/**
 * Ensure the data directory and styles file exist
 */
const ensureStylesFile = () => {
  const dir = path.dirname(STYLES_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STYLES_FILE_PATH)) {
    fs.writeFileSync(STYLES_FILE_PATH, JSON.stringify(DEFAULT_STYLES, null, 2));
  }
};

/**
 * GET /api/admin/styles
 * Get current global style config
 */
const getStyles = async (req, res) => {
  try {
    ensureStylesFile();
    const data = fs.readFileSync(STYLES_FILE_PATH, 'utf-8');
    const styles = JSON.parse(data);

    return res.status(200).json({
      success: true,
      data: { styles },
    });
  } catch (error) {
    console.error('Get Styles Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch styles.',
    });
  }
};

/**
 * PUT /api/admin/styles
 * Update global style config (Super Admin only)
 */
const updateStyles = async (req, res) => {
  try {
    const newStyles = req.body;

    if (!newStyles || typeof newStyles !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Style data is required',
      });
    }

    ensureStylesFile();

    // Read current styles and merge with updates
    const currentData = fs.readFileSync(STYLES_FILE_PATH, 'utf-8');
    const currentStyles = JSON.parse(currentData);
    const mergedStyles = { ...currentStyles, ...newStyles };

    // Write updated styles
    fs.writeFileSync(STYLES_FILE_PATH, JSON.stringify(mergedStyles, null, 2));

    return res.status(200).json({
      success: true,
      message: 'Styles updated successfully',
      data: { styles: mergedStyles },
    });
  } catch (error) {
    console.error('Update Styles Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update styles.',
    });
  }
};

module.exports = {
  getStyles,
  updateStyles,
};
