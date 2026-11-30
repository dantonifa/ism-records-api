
export async function handleGradeSubmission(
  request,
  { authorize, connect, findTeacher, validate, save },
) {
  // Authenticate and authorize the requester.
  const { user, response } = await authorize();

  if (response) {
    return response;
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, error: "Invalid JSON" },
      { status: 400 },
    );
  }

  const { submission, error } = validate(body);

  if (error) {
    return Response.json(
      { success: false, error },
      { status: 400 },
    );
  }

  try {
    await connect();

    const teacher = await findTeacher(user.id);

    if (!teacher) {
      return Response.json(
        {
          success: false,
          error: "No teacher profile is linked to your account.",
        },
        { status: 403 },
      );
    }

    const savedSubmission = await save({
      ...submission,
      teacherId: teacher._id,
    });

    return Response.json(
      { success: true, data: savedSubmission },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error submitting grades:", error);

    return Response.json(
      { success: false, error: "Failed to submit grades" },
      { status: 500 },
    );
  }
}
