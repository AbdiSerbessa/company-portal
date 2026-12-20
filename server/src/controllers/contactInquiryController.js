import ContactInquiry from '../models/ContactInquiry.js';

// @desc    Submit a contact inquiry
// @route   POST /api/inquiries
// @access  Public
export const createInquiry = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    const inquiry = await ContactInquiry.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({
      message: 'Your inquiry has been submitted successfully',
      inquiry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all contact inquiries (optionally filter by status)
// @route   GET /api/inquiries?status=new
// @access  Private (admin, editor)
export const getInquiries = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const inquiries = await ContactInquiry.find(filter).sort({ createdAt: -1 });
    res.status(200).json(inquiries);
  } catch (error) {
    next(error);
  }
};

// @desc    Update inquiry status (new | read | replied | archived)
// @route   PATCH /api/inquiries/:id
// @access  Private (admin, editor)
export const updateInquiryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const inquiry = await ContactInquiry.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    res.status(200).json(inquiry);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an inquiry
// @route   DELETE /api/inquiries/:id
// @access  Private (admin, editor)
export const deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await ContactInquiry.findByIdAndDelete(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    res.status(200).json({ message: 'Inquiry deleted successfully' });
  } catch (error) {
    next(error);
  }
};