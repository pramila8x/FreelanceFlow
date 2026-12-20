export function errorHandler(error, req, res, next) {
  if(res.headersSent) return next(error);
  if(error.name==='ValidationError' || error.name==='CastError') return res.status(400).json({message:error.message});
  if(error.type==='entity.parse.failed') return res.status(400).json({message:'Malformed JSON.'});
  if(error.type==='entity.too.large') return res.status(413).json({message:'Request too large.'});
  if(error.status && error.status<500) return res.status(error.status).json({message:error.message});
  console.error(error.name,error.message);
  res.status(500).json({message:'Server error. Try again.'});
}
