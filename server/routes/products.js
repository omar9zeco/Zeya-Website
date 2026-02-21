const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const sharp = require('sharp');
const { auth, adminAuth } = require('../middleware/auth');

const DATA_FILE = path.join(__dirname, '../data/products.json');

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
        // Generate unique filename: product-{timestamp}-{random}.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'product-' + uniqueSuffix + ext);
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

// Helper to read products
const getProducts = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading products file:', err);
        return [];
    }
};

// Helper to write products
const saveProducts = (products) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 4));
    } catch (err) {
        console.error('Error writing products file:', err);
    }
};

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', (req, res) => {
    try {
        const products = getProducts();
        res.json(products);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
router.get('/:id', (req, res) => {
    try {
        const products = getProducts();
        const product = products.find(p => p.id === parseInt(req.params.id));
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   POST /api/products
// @desc    Add a new product with image upload
// @access  Private/Admin
router.post('/', auth, adminAuth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'gallery', maxCount: 10 }]), async (req, res) => {
    try {
        const { name, description, price, count, total, color, collection } = req.body;
        
        // Validation
        if (!name || !price) {
            return res.status(400).json({ msg: 'Name and price are required' });
        }

        // Handle Main Image Path
        let imagePath = '';
        if (req.files && req.files['image']) {
            const file = req.files['image'][0];
            const filename = await optimizeImage(file.path); // Use await here
            imagePath = `/assets/uploads/${filename}`;
        } else if (req.body.imageUrl) {
            imagePath = req.body.imageUrl;
        }

        // Handle Gallery Images
        let galleryPaths = [];
        if (req.files && req.files['gallery']) {
            for (const file of req.files['gallery']) {
                 const filename = await optimizeImage(file.path); // Use await here
                 galleryPaths.push(`/assets/uploads/${filename}`);
            }
        }

        const products = getProducts();
        const newProduct = {
            id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
            name,
            description: description || '',
            price,
            count: count || '0',
            total: total || '0',
            color: color || '#000000',
            collection: collection || '',
            image: imagePath,
            gallery: galleryPaths
        };

        products.push(newProduct);
        saveProducts(products);
        
        res.status(201).json(newProduct);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private/Admin
router.put('/:id', auth, adminAuth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'gallery', maxCount: 10 }]), async (req, res) => {
    try {
        const products = getProducts();
        const index = products.findIndex(p => p.id === parseInt(req.params.id));

        if (index === -1) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        const { name, description, price, count, total, color, collection } = req.body;
        const product = products[index];

        // Handle Main Image Update
        let imagePath = product.image;
        if (req.files && req.files['image']) {
            // Delete old image if it exists locally
            if (product.image && product.image.startsWith('/assets/uploads/')) {
                const oldFilePath = path.join(__dirname, '../../public', product.image);
                if (fs.existsSync(oldFilePath)) {
                    try { fs.unlinkSync(oldFilePath); } catch(e) {}
                }
            }
            // Optimize Image
            const file = req.files['image'][0];
            const filename = await optimizeImage(file.path);
            imagePath = `/assets/uploads/${filename}`;
        } else if (req.body.imageUrl) {
            // Manual URL update
            imagePath = req.body.imageUrl;
        }

        // Handle Gallery Update (Append new images)
        let gallery = product.gallery || [];
        if (req.files && req.files['gallery']) {
            for (const file of req.files['gallery']) {
                 const filename = await optimizeImage(file.path);
                 gallery.push(`/assets/uploads/${filename}`);
            }
        }
        
        // Update fields
        const updatedProduct = {
            ...product,
            name: name || product.name,
            description: description || product.description,
            price: price || product.price,
            count: count || product.count,
            total: total || product.total,
            color: color || product.color,
            collection: collection || product.collection,
            image: imagePath,
            gallery: gallery
        };

        products[index] = updatedProduct;
        saveProducts(products);

        res.json(updatedProduct);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private/Admin
router.delete('/:id', auth, adminAuth, (req, res) => {
    try {
        const products = getProducts();
        const index = products.findIndex(p => p.id === parseInt(req.params.id));
        
        if (index === -1) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        // Optional: Delete image file if it exists locally
        const product = products[index];
        if (product.image && product.image.startsWith('/assets/uploads/')) {
            const filePath = path.join(__dirname, '../../public', product.image);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        products.splice(index, 1);
        saveProducts(products);
        
        res.json({ msg: 'Product removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
});

module.exports = router;
