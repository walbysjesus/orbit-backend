// File: routes/auth.routes.js

import express from 'express';
import {register, login, me} from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

/**
 * AUTH - ORBIT
 * Base: /api/auth
 */

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);

export default router;
