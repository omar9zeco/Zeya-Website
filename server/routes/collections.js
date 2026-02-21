const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const sharp = require('sharp');
const { auth, adminAuth } = require('../middleware/auth');

const DATA_FILE = path.join(__dirname, '../data/collections.json');

// --- Multer Configuration ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Determine upload path: public/assets/uploads
        // __dirname is .../server/routes
        const uploadPath = path.join(__dirname, '../../public/assets/uploads');
        
        // Ensure directory exists
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Generate unique filename: collection-{timestamp}-{random}.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'collection-' + uniqueSuffix + ext);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 100 * 1024 * 1024 } // 100MB Limit
});

// Helper to optimize image
const optimizeImage = async (filePath) => {
    try {
        const dir = path.dirname(filePath);
        const ext = path.extname(filePath);
        const name = path.basename(filePath, ext);
        const newFilename = `${name}.webp`;
        const newFilePath = path.join(dir, newFilename);

        await sharp(filePath)
            .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(newFilePath);

        // Delete original file
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        } catch (e) {
            console.error('Error deleting original file:', e);
        }

        return newFilename;
    } catch (err) {
        console.error('Image optimization failed:', err);
        // Fallback to original file if optimization fails
        return path.basename(filePath);
    }
};

// Helper to read collections
const getCollections = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading collections file:', err);
        return [];
    }
};

// Helper to write collections
const saveCollections = (collections) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(collections, null, 4));
    } catch (err) {
        console.error('Error writing collections file:', err);
    }
};

// @route   GET /api/collections
// @desc    Get all collections
// @access  Public
router.get('/', (req, res) => {
    try {
        const collections = getCollections();
        res.json(collections);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   POST /api/collections
// @desc    Create a new collection
// @access  Private/Admin
router.post('/', auth, adminAuth, (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ msg: err.message });
        }
        if (!req.body) req.body = {};
        next();
    });
}, async (req, res) => {
    try {
        const { name, description } = req.body;
        
        if (!name) {
            return res.status(400).json({ msg: 'Name is required' });
        }

        const collections = getCollections();
        
        // Check duplicate
        if (collections.find(c => c.name.toLowerCase() === name.toLowerCase())) {
            return res.status(400).json({ msg: 'Collection already exists' });
        }

        let imagePath = '';
        if (req.file) {
            // Optimize Image
            const filename = await optimizeImage(req.file.path);
            imagePath = `/assets/uploads/${filename}`;
        }

        const newCollection = {
            id: Date.now(), // Simple unique ID
            name,
            description: description || '',
            image: imagePath,
            createdAt: new Date()
        };

        collections.push(newCollection);
        saveCollections(collections);
        
        res.status(201).json(newCollection);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   PUT /api/collections/:id
// @desc    Update a collection
// @access  Private/Admin
router.put('/:id', auth, adminAuth, (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ msg: err.message });
        }
        if (!req.body) req.body = {};
        next();
    });
}, async (req, res) => {
    try {
        const { name, description } = req.body;
        const collections = getCollections();
        const index = collections.findIndex(c => c.id === parseInt(req.params.id));
        
        if (index === -1) {
            return res.status(404).json({ msg: 'Collection not found' });
        }

        const collection = collections[index];
        
        // Update fields if provided
        if (name) collection.name = name;
        if (description) collection.description = description;
        
        // Update image if provided
        if (req.file) {
            // Optional: Delete old image if it exists
            const filename = await optimizeImage(req.file.path);
            collection.image = `/assets/uploads/${filename}`;
        }

        saveCollections(collections);
        res.json(collection);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   DELETE /api/collections/:id
// @desc    Delete a collection
// @access  Private/Admin
router.delete('/:id', auth, adminAuth, (req, res) => {
    try {
        const collections = getCollections();
        const index = collections.findIndex(c => c.id === parseInt(req.params.id));
        
        if (index === -1) {
            return res.status(404).json({ msg: 'Collection not found' });
        }

        collections.splice(index, 1);
        saveCollections(collections);
        
        res.json({ msg: 'Collection removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

module.exports = router;
