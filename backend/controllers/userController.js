import User from '../models/User.js';
import Employee from '../models/Employee.js';
import generateToken from '../utils/generateToken.js';

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = async (req, res, next) => {
  const { username, mobile, password, role } = req.body;

  console.log(`Login attempt: role=${role}, username=${username}, mobile=${mobile}`);

  try {
    let user;
    if (role === 'Admin') {
      // Case-insensitive search for admin username
      user = await User.findOne({ 
        username: { $regex: new RegExp(`^${username}$`, 'i') }, 
        role: 'Admin' 
      });
    } else {
      // Search for employee by mobile number
      const employee = await Employee.findOne({ mobile });
      
      if (employee) {
        user = await User.findById(employee.user);
      }
    }

    if (!user) {
      console.log('Login failed: User not found');
      res.status(401);
      throw new Error('Access Denied: User not found in system.');
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log('Login failed: Password mismatch');
      res.status(401);
      throw new Error('Access Denied: Invalid security credentials.');
    }

    console.log(`Login successful for user: ${user.username || user.employeeId}`);

    res.json({
      _id: user._id,
      username: user.username,
      employeeId: user.employeeId,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json({
      _id: user._id,
      username: user.username,
      employeeId: user.employeeId,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile (username / password)
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  const { username, password } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (typeof username === 'string' && username.trim()) {
      const cleanUsername = username.trim();
      if (cleanUsername !== user.username) {
        const exists = await User.findOne({ username: cleanUsername, _id: { $ne: user._id } });
        if (exists) {
          res.status(400);
          throw new Error('Username is already taken');
        }
        user.username = cleanUsername;
      }
    }

    if (password) {
      if (password.length < 6) {
        res.status(400);
        throw new Error('Password must be at least 6 characters');
      }
      // Hashed automatically by the pre-save hook
      user.password = password;
    }

    const updated = await user.save();

    res.json({
      _id: updated._id,
      username: updated.username,
      employeeId: updated.employeeId,
      role: updated.role,
    });
  } catch (error) {
    next(error);
  }
};

export { authUser, getProfile, updateProfile };
