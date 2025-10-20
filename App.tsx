import React, { useState, useRef } from 'react';
import { FormData, FormErrors, EnglishLevel } from './types';
import Input from './components/Input';
import Select from './components/Select';
import Button from './components/Button';
import StarrySky, { StarrySkyRef } from './components/StarrySky';

// ✅ Live URL: The form is now connected to your Google Sheet via this Web App URL.
const GOOGLE_SHEET_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbya23dcxibIk-4k1tHRsqjVGKo5mUc7JbUPcKyQ-s-Bm9xL7J1jyf27zYzzesUQLDHKdw/exec';

const RAZORPAY_PAYMENT_LINK = 'https://rzp.io/rzp/Rnlnfdpo';

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    location: '',
    contactNumber: '',
    whatsappNumber: '',
    occupation: '',
    englishLevel: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSameAsContact, setIsSameAsContact] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const starrySkyRef = useRef<StarrySkyRef>(null);

  const handleTyping = (e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    // Only sprinkle on character keys, not control keys like backspace, shift, etc.
    if (e.key.length === 1) {
        starrySkyRef.current?.triggerSprinkles(e.currentTarget);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email address is invalid';
    }
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.contactNumber.trim()) {
        newErrors.contactNumber = 'Contact number is required';
    } else if (!/^\d{10,15}$/.test(formData.contactNumber)) {
        newErrors.contactNumber = 'Contact number must be 10-15 digits';
    }
    if (!isSameAsContact && !formData.whatsappNumber.trim()) {
        newErrors.whatsappNumber = 'WhatsApp number is required';
    } else if (!isSameAsContact && !/^\d{10,15}$/.test(formData.whatsappNumber)) {
        newErrors.whatsappNumber = 'WhatsApp number must be 10-15 digits';
    }
    if (!formData.occupation.trim()) newErrors.occupation = 'Occupation is required';
    if (!formData.englishLevel) newErrors.englishLevel = 'Please select your English level';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSameAsContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsSameAsContact(e.target.checked);
    if (e.target.checked) {
      setFormData(prev => ({ ...prev, whatsappNumber: prev.contactNumber }));
      setErrors(prev => ({...prev, whatsappNumber: undefined}));
    } else {
      setFormData(prev => ({ ...prev, whatsappNumber: '' }));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
        const updatedData = { ...prev, [name]: value };
        if(name === 'contactNumber' && isSameAsContact){
            updatedData.whatsappNumber = value;
        }
        return updatedData;
    });

    if (errors[name as keyof FormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmissionError(null);
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    const dataToSubmit = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      dataToSubmit.append(key, value);
    });

    try {
      // Using 'no-cors' mode to submit data to the Google Apps Script.
      // This prevents a CORS error, but means we cannot read the response.
      // We assume the request is successful if no network error is thrown.
      await fetch(GOOGLE_SHEET_WEB_APP_URL, {
        method: 'POST',
        body: dataToSubmit,
        mode: 'no-cors',
      });
      setIsSubmitted(true);
      console.log('Form data submission initiated (no-cors). Redirecting to payment...');
      setTimeout(() => {
        window.location.href = RAZORPAY_PAYMENT_LINK;
      }, 1000); // Short delay to show success message

    } catch (error) {
      // This will now only catch genuine network errors.
      console.error('Network error during form submission:', error);
      setSubmissionError('A network error occurred. Please check your connection and try again.');
      setIsLoading(false);
    } 
  };
  
  if (isSubmitted) {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 font-sans text-white text-center">
            <div>
                <svg className="mx-auto h-12 w-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <h2 className="mt-4 text-2xl font-bold">Thank You!</h2>
                <p className="mt-2 text-lg">Your registration is complete.</p>
                <p className="text-gray-400">You will be redirected to the payment page shortly.</p>
            </div>
        </div>
    );
  }

  return (
    <>
      <StarrySky ref={starrySkyRef} />
      <div className="min-h-screen flex items-center justify-center p-4 font-sans">
        <div className="animated-border max-w-2xl w-full mx-auto bg-black/50 backdrop-blur-xl rounded-2xl shadow-2xl p-8 md:p-12">
          <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-wide">Registration Details</h1>
              <p className="text-gray-300 mt-2">Complete your registration to proceed to payment.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Full Name" id="name" name="name" type="text" value={formData.name} onChange={handleChange} onKeyUp={handleTyping} error={errors.name} placeholder="John Doe" required />
              <Input label="Email Address" id="email" name="email" type="email" value={formData.email} onChange={handleChange} onKeyUp={handleTyping} error={errors.email} placeholder="you@example.com" required />
            </div>

            <Input label="Location" id="location" name="location" type="text" value={formData.location} onChange={handleChange} onKeyUp={handleTyping} error={errors.location} placeholder="City, Country" required />
            <Input label="Occupation" id="occupation" name="occupation" type="text" value={formData.occupation} onChange={handleChange} onKeyUp={handleTyping} error={errors.occupation} placeholder="e.g., Software Engineer" required />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Contact Number" id="contactNumber" name="contactNumber" type="tel" value={formData.contactNumber} onChange={handleChange} onKeyUp={handleTyping} error={errors.contactNumber} placeholder="1234567890" required />
               <div>
                  <Input label="WhatsApp Number" id="whatsappNumber" name="whatsappNumber" type="tel" value={formData.whatsappNumber} onChange={handleChange} onKeyUp={handleTyping} error={errors.whatsappNumber} placeholder="1234567890" required disabled={isSameAsContact} />
                  <div className="flex items-center mt-2">
                      <input id="sameAsContact" name="sameAsContact" type="checkbox" checked={isSameAsContact} onChange={handleSameAsContactChange} className="h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-500 rounded bg-black/20" />
                      <label htmlFor="sameAsContact" className="ml-2 block text-sm text-gray-200">Same as Contact Number</label>
                  </div>
              </div>
            </div>
            
            <Select label="English Speaking Level" id="englishLevel" name="englishLevel" value={formData.englishLevel} onChange={handleChange} onKeyUp={handleTyping} error={errors.englishLevel} required>
              <option value="" disabled className="text-gray-500 bg-gray-900">Select your level</option>
              <option value={EnglishLevel.MODERATE} className="text-white bg-gray-900">Moderate</option>
              <option value={EnglishLevel.LOW} className="text-white bg-gray-900">Low</option>
            </Select>
            
            {submissionError && <div className="p-3 bg-red-500/30 border-l-4 border-red-400 text-red-100"><p>{submissionError}</p></div>}
            
            <div className="pt-4">
              <Button type="submit" isLoading={isLoading}>
                Submit & Proceed to Payment
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default App;
