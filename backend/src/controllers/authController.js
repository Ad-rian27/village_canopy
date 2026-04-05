const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.register = async (req, res) => {
  const { email, password, full_name, phone, country } = req.body;
  if (!email || !password || !full_name) {
    return res.status(400).json({ error: 'Email, password and full name are required' });
  }

  try {
    const { data: existing } = await supabase
      .from('users').select('id').eq('email', email).single();
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 12);

    // Create Supabase Auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (authError) throw authError;

    // Insert into public users table
    const { data: user, error } = await supabase
      .from('users')
      .insert({ id: authData.user.id, email, full_name, phone, country, role: 'guest' })
      .select()
      .single();
    if (error) throw error;

    const token = generateToken(user.id);
    res.status(201).json({ token, user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) return res.status(401).json({ error: 'Invalid credentials' });

    const { data: user, error } = await supabase
      .from('users').select('id, email, full_name, role, phone, country').eq('id', authData.user.id).single();
    if (error) throw error;

    const token = generateToken(user.id);
    res.json({ token, user });
  } catch {
    res.status(500).json({ error: 'Login failed' });
  }
};

exports.me = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res) => {
  const { full_name, phone, country } = req.body;
  try {
    const { data, error } = await supabase
      .from('users')
      .update({ full_name, phone, country })
      .eq('id', req.user.id)
      .select()
      .single();
    if (error) throw error;
    res.json({ user: data });
  } catch {
    res.status(500).json({ error: 'Profile update failed' });
  }
};
