
export const validation = (Schema) => {
    return (req, res, next) => {
        const validationErrors = []; 
        for (const key of Object.keys(Schema)) {
            const data = Schema[key].validate(req[key], { abortEarly: false });

            if (data?.error) {
                validationErrors.push(...data.error.details);
            }
        }

        if (validationErrors.length) {
            return res.status(400).json({ error: validationErrors });
        }

        return next();
    };
};
