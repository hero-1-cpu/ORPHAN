import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import React, { useState, useRef } from 'react';

function UploadVideo() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState(null);
    const [loader, setLoader] = useState(false);
    const [progress, setProgress] = useState(0);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [category, setCategory] = useState("education");
    const [tags, setTags] = useState("");
    const [visibility, setVisibility] = useState("public");
    const [uploadStep, setUploadStep] = useState(1); // Multi-step form

    const navigate = useNavigate();
    const videoInputRef = useRef(null);
    const thumbnailInputRef = useRef(null);

    const handleToggleModal = () => {
        setIsModalOpen(!isModalOpen);
        if (!isModalOpen) {
            setProgress(0);
            setSuccessMessage("");
            setErrorMessage("");
            setUploadStep(1);
        } else {
            // Reset form
            setTitle("");
            setDescription("");
            setThumbnail(null);
            setThumbnailPreview(null);
            setVideoFile(null);
            setVideoPreview(null);
            setCategory("education");
            setTags("");
            setVisibility("public");
        }
    };

    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setThumbnail(file);
            const reader = new FileReader();
            reader.onload = () => setThumbnailPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleVideoFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setVideoFile(file);
            const reader = new FileReader();
            reader.onload = () => setVideoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleDragOver = (e, type) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.add('bg-violet-50', 'border-violet-400');
    };

    const handleDragLeave = (e, type) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.remove('bg-violet-50', 'border-violet-400');
    };

    const handleDrop = (e, type) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.remove('bg-violet-50', 'border-violet-400');

        const files = e.dataTransfer.files;
        if (type === 'video' && files[0]) {
            handleVideoFileChange({ target: { files } });
        } else if (type === 'thumbnail' && files[0]) {
            handleThumbnailChange({ target: { files } });
        }
    };

    const validateStep = () => {
        if (uploadStep === 1) {
            if (!videoFile) {
                setErrorMessage("Please select a video file");
                return false;
            }
            if (!thumbnail) {
                setErrorMessage("Please select a thumbnail");
                return false;
            }
        }
        if (uploadStep === 2) {
            if (!title.trim()) {
                setErrorMessage("Please enter a title");
                return false;
            }
            if (title.length < 5) {
                setErrorMessage("Title must be at least 5 characters");
                return false;
            }
            if (!description.trim()) {
                setErrorMessage("Please enter a description");
                return false;
            }
        }
        setErrorMessage("");
        return true;
    };

    const handleNextStep = () => {
        if (validateStep()) {
            setUploadStep(uploadStep + 1);
        }
    };

    const handlePrevStep = () => {
        setErrorMessage("");
        setUploadStep(uploadStep - 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateStep()) return;

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('thumbnail', thumbnail);
        formData.append('videoFile', videoFile);
        formData.append('category', category);
        formData.append('tags', tags);
        formData.append('visibility', visibility);

        try {
            setLoader(true);
            setErrorMessage("");

            const token = localStorage.getItem('token');

            const res = await axios.post(
                'http://localhost:5000/api/v1/videos/publish',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    },
                    onUploadProgress: (event) => {
                        const percent = Math.round((event.loaded * 100) / event.total);
                        setProgress(percent);
                    }
                }
            );

            setSuccessMessage("🎉 Video uploaded successfully!");
            setLoader(false);
            
            setTimeout(() => {
                handleToggleModal();
                navigate("/your_channel");
            }, 2000);

        } catch (error) {
            console.error("Video Upload error: ", error);
            setErrorMessage(error.response?.data?.message || "Something went wrong!");
            setLoader(false);
        }
    };

    return (
        <>
            {/* Upload Button - Premium Style */}
            <div className='text-center py-8'>
                <button
                    onClick={handleToggleModal}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/40 text-white font-bold rounded-lg transition-all hover:scale-105 active:scale-95"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create
                </button>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex justify-center items-center w-full h-full bg-black/60 backdrop-blur-sm p-4">
                    <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-black">🎬 Share Your Video</h3>
                                <p className="text-violet-100 text-sm mt-1">Step {uploadStep} of 3</p>
                            </div>
                            <button
                                onClick={handleToggleModal}
                                className="text-white hover:bg-white/20 rounded-lg p-2 transition-all"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-1 bg-gray-200">
                            <div
                                className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-300"
                                style={{ width: `${(uploadStep - 1) * 33.33}%` }}
                            ></div>
                        </div>

                        {/* Messages */}
                        {successMessage && (
                            <div className="m-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-green-700 font-bold">{successMessage}</p>
                            </div>
                        )}
                        {errorMessage && (
                            <div className="m-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 font-bold">⚠️ {errorMessage}</p>
                            </div>
                        )}

                        {/* Form Content */}
                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                            
                            {/* STEP 1: Upload Files */}
                            {uploadStep === 1 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-3">
                                            📹 Video File <span className="text-red-500">*</span>
                                        </label>
                                        <div
                                            onDragOver={(e) => handleDragOver(e, 'video')}
                                            onDragLeave={(e) => handleDragLeave(e, 'video')}
                                            onDrop={(e) => handleDrop(e, 'video')}
                                            onClick={() => videoInputRef.current?.click()}
                                            className="relative border-2 border-dashed border-violet-300 rounded-xl p-8 cursor-pointer hover:bg-violet-50 transition-all text-center"
                                        >
                                            {videoPreview ? (
                                                <div className="space-y-2">
                                                    <video
                                                        src={videoPreview}
                                                        className="w-32 h-20 mx-auto rounded object-cover"
                                                    />
                                                    <p className="text-sm font-bold text-violet-600">{videoFile.name}</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <svg className="w-12 h-12 text-violet-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                    </svg>
                                                    <p className="text-gray-700 font-bold">Drag & drop your video here</p>
                                                    <p className="text-sm text-gray-500">or click to select (MP4, WebM, etc.)</p>
                                                </div>
                                            )}
                                            <input
                                                ref={videoInputRef}
                                                type="file"
                                                onChange={handleVideoFileChange}
                                                accept="video/*"
                                                className="hidden"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-3">
                                            🖼️ Thumbnail <span className="text-red-500">*</span>
                                        </label>
                                        <div
                                            onDragOver={(e) => handleDragOver(e, 'thumbnail')}
                                            onDragLeave={(e) => handleDragLeave(e, 'thumbnail')}
                                            onDrop={(e) => handleDrop(e, 'thumbnail')}
                                            onClick={() => thumbnailInputRef.current?.click()}
                                            className="border-2 border-dashed border-violet-300 rounded-xl p-6 cursor-pointer hover:bg-violet-50 transition-all text-center"
                                        >
                                            {thumbnailPreview ? (
                                                <div className="space-y-2">
                                                    <img
                                                        src={thumbnailPreview}
                                                        alt="Thumbnail"
                                                        className="w-40 h-24 mx-auto rounded object-cover"
                                                    />
                                                    <p className="text-sm font-bold text-violet-600">{thumbnail.name}</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <svg className="w-10 h-10 text-violet-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <p className="text-gray-700 font-bold">Upload thumbnail</p>
                                                    <p className="text-sm text-gray-500">JPG, PNG (recommended: 1280x720)</p>
                                                </div>
                                            )}
                                            <input
                                                ref={thumbnailInputRef}
                                                type="file"
                                                onChange={handleThumbnailChange}
                                                accept="image/*"
                                                className="hidden"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* STEP 2: Details */}
                            {uploadStep === 2 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">
                                            📝 Title <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Give your video an engaging title..."
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            maxLength="100"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent"
                                            required
                                        />
                                        <div className="flex justify-between mt-1">
                                            <p className="text-xs text-gray-500">Make it catchy and descriptive</p>
                                            <p className="text-xs text-gray-500">{title.length}/100</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-2">
                                            📄 Description <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            placeholder="Tell viewers what your video is about..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            rows={5}
                                            maxLength="5000"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent resize-none"
                                            required
                                        />
                                        <div className="flex justify-between mt-1">
                                            <p className="text-xs text-gray-500">Include details, timestamps, links...</p>
                                            <p className="text-xs text-gray-500">{description.length}/5000</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-900 mb-2">
                                                🏷️ Category
                                            </label>
                                            <select
                                                value={category}
                                                onChange={(e) => setCategory(e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
                                            >
                                                <option value="education">Education</option>
                                                <option value="entertainment">Entertainment</option>
                                                <option value="music">Music</option>
                                                <option value="gaming">Gaming</option>
                                                <option value="technology">Technology</option>
                                                <option value="vlog">Vlog</option>
                                                <option value="sports">Sports</option>
                                                <option value="howto">How-to</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-gray-900 mb-2">
                                                #️⃣ Tags
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="creative, tutorial..."
                                                value={tags}
                                                onChange={(e) => setTags(e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* STEP 3: Settings */}
                            {uploadStep === 3 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-900 mb-4">
                                            👁️ Who can watch this?
                                        </label>
                                        <div className="space-y-3">
                                            <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-violet-50 transition-all"
                                                style={{borderColor: visibility === 'public' ? '#7C3AED' : '#E5E7EB'}}>
                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    value="public"
                                                    checked={visibility === 'public'}
                                                    onChange={(e) => setVisibility(e.target.value)}
                                                    className="w-4 h-4"
                                                />
                                                <div className="ml-4">
                                                    <p className="font-bold text-gray-900">🌍 Public</p>
                                                    <p className="text-sm text-gray-500">Anyone can find and watch</p>
                                                </div>
                                            </label>

                                            <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-violet-50 transition-all"
                                                style={{borderColor: visibility === 'private' ? '#7C3AED' : '#E5E7EB'}}>
                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    value="private"
                                                    checked={visibility === 'private'}
                                                    onChange={(e) => setVisibility(e.target.value)}
                                                    className="w-4 h-4"
                                                />
                                                <div className="ml-4">
                                                    <p className="font-bold text-gray-900">🔒 Private</p>
                                                    <p className="text-sm text-gray-500">Only you can watch</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    {/* File Summary */}
                                    <div className="bg-violet-50 rounded-lg p-4 border border-violet-200">
                                        <p className="font-bold text-gray-900 mb-3">📋 Upload Summary</p>
                                        <div className="space-y-2 text-sm">
                                            <p><span className="font-semibold">Video:</span> {videoFile?.name}</p>
                                            <p><span className="font-semibold">Size:</span> {(videoFile?.size / (1024 * 1024)).toFixed(2)} MB</p>
                                            <p><span className="font-semibold">Title:</span> {title}</p>
                                            <p><span className="font-semibold">Category:</span> {category}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Upload Progress */}
                            {loader && (
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <p className="font-bold text-gray-900">Uploading...</p>
                                        <p className="font-bold text-violet-600">{progress}%</p>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                        <div
                                            className="bg-gradient-to-r from-violet-600 to-indigo-600 h-3 rounded-full transition-all duration-300"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </form>

                        {/* Footer - Buttons */}
                        <div className="border-t border-gray-200 bg-gray-50 p-6 flex gap-3 justify-end">
                            <button
                                onClick={handleToggleModal}
                                className="px-6 py-2 text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-100 font-bold transition-all"
                            >
                                Cancel
                            </button>

                            {uploadStep > 1 && (
                                <button
                                    onClick={handlePrevStep}
                                    disabled={loader}
                                    className="px-6 py-2 text-gray-900 border border-violet-600 rounded-lg hover:bg-violet-50 font-bold transition-all disabled:opacity-50"
                                >
                                    ← Back
                                </button>
                            )}

                            {uploadStep < 3 ? (
                                <button
                                    onClick={handleNextStep}
                                    disabled={loader}
                                    className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:shadow-lg font-bold transition-all disabled:opacity-50"
                                >
                                    Next →
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    onClick={handleSubmit}
                                    disabled={loader}
                                    className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:shadow-lg font-bold transition-all disabled:opacity-50 flex items-center gap-2"
                                >
                                    {loader ? `⏳ ${progress}%` : "🚀 Upload"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default UploadVideo;