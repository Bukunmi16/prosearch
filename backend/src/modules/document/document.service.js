import Document from './document.model.js';

export const getAllDocuments = async () => {
    return await Document.find()
    // .populate('owner', 'name email')
}

export const createDocument = async (data) => {
    const {type, title, verificationStatus} = data;
    const document = await Document.create({ type, title, verificationStatus });
    console.log(document);
    
    return document 
}