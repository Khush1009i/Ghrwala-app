const exifParser = require('exif-parser');

exports.extractMetadata = (buffer) => {
    try {
        const parser = exifParser.create(buffer);
        const result = parser.parse();

        // Extract relevant tags
        const metadata = {
            captureTime: result.tags.DateTimeOriginal ? new Date(result.tags.DateTimeOriginal * 1000) : null,
            device: result.tags.Model ? `${result.tags.Make || ''} ${result.tags.Model}`.trim() : null
        };

        return metadata;
    } catch (error) {
        console.error('Metadata extraction error:', error);
        return { captureTime: null, device: null };
    }
};
