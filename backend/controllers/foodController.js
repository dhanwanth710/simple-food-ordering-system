import Food from '../models/Food.js';

// @desc    Fetch all foods with optional filters
// @route   GET /api/foods
// @access  Public
const getFoods = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};

    const foods = await Food.find({ ...keyword, ...category });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single food by ID
// @route   GET /api/foods/:id
// @access  Public
const getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      res.json(food);
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a food item
// @route   POST /api/foods
// @access  Private/Admin
const createFood = async (req, res) => {
  const { name, price, description, image, category, rating } = req.body;

  try {
    const food = new Food({
      name,
      price,
      description,
      image,
      category,
      rating: rating || 4.5,
    });

    const createdFood = await food.save();
    res.status(201).json(createdFood);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a food item
// @route   PUT /api/foods/:id
// @access  Private/Admin
const updateFood = async (req, res) => {
  const { name, price, description, image, category, isAvailable } = req.body;

  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      food.name = name || food.name;
      food.price = price !== undefined ? price : food.price;
      food.description = description || food.description;
      food.image = image || food.image;
      food.category = category || food.category;
      food.isAvailable = isAvailable !== undefined ? isAvailable : food.isAvailable;

      const updatedFood = await food.save();
      res.json(updatedFood);
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a food item
// @route   DELETE /api/foods/:id
// @access  Private/Admin
const deleteFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      await Food.deleteOne({ _id: req.params.id });
      res.json({ message: 'Food item removed' });
    } else {
      res.status(404).json({ message: 'Food item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { getFoods, getFoodById, createFood, updateFood, deleteFood };
